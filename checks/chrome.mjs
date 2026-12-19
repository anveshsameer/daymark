import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, constants, mkdtemp, rm } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { tmpdir } from 'node:os';

export async function findBrowser() {
  const paths = process.env.CHROME_PATH ? [process.env.CHROME_PATH] : [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ];
  for (const path of paths) {
    if (!isAbsolute(path)) continue;
    try {
      await access(path, constants.X_OK);
      return path;
    } catch {
      // Try the next local installation. Never download a browser.
    }
  }
}

// A private DevTools pipe connects only to this child. No discovery of other
// browser processes, debug listener, or reuse of a profile or existing tab.
export async function launch(executable, t) {
  const profile = await mkdtemp(join(tmpdir(), 'daymark-chrome-'));
  const child = spawn(executable, [
    '--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + profile,
    '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--disable-extensions', '--disable-default-apps', '--disable-breakpad',
    '--no-first-run', '--no-default-browser-check', '--no-proxy-server',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    '--use-mock-keychain', '--password-store=basic', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const input = child.stdio[3];
  const output = child.stdio[4];
  let sequence = 0;
  const pending = new Map();
  let buffer = '';
  let sessionId;
  let load;

  function rejectAll(error) {
    for (const request of pending.values()) request.reject(error);
    pending.clear();
    load?.reject(error);
  }
  child.on('error', rejectAll);
  child.on('exit', code => rejectAll(new Error('Isolated Chrome exited: ' + code)));
  input.on('error', rejectAll);
  output.on('error', rejectAll);
  output.setEncoding('utf8');
  output.on('data', chunk => {
    const messages = (buffer + chunk).split('\0');
    buffer = messages.pop();
    for (const message of messages) {
      const { id, result, error, method, params, sessionId: target } = JSON.parse(message);
      if (target === sessionId && method === 'Page.loadEventFired') load?.resolve();
      if (target === sessionId && method === 'Page.javascriptDialogOpening') {
        const accept = params.type === 'confirm' && params.message === 'Delete “Try <b>editing</b>”? This cannot be undone.';
        send('Page.handleJavaScriptDialog', { accept }).catch(rejectAll);
      }
      const request = pending.get(id);
      if (!request) continue;
      pending.delete(id);
      if (error) request.reject(new Error(error.message));
      else request.resolve(result);
    }
  });

  function send(method, params = {}, target = sessionId) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      input.write(JSON.stringify({ id, method, params, sessionId: target ?? undefined }) + '\0');
    });
  }

  t.after(async () => {
    if (child.pid && child.exitCode === null && !child.signalCode) {
      const stopped = once(child, 'exit');
      const force = setTimeout(() => child.kill('SIGKILL'), 3000);
      send('Browser.close', {}, null).catch(() => child.kill());
      await stopped;
      clearTimeout(force);
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 3 });
  });

  const { product } = await send('Browser.getVersion');
  t.diagnostic(product + ' on ' + process.platform);
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.enable');

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression, returnByValue: true, awaitPromise: true, userGesture: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  }

  async function navigate(url) {
    load = Promise.withResolvers();
    const [response] = await Promise.all([send('Page.navigate', { url }), load.promise]);
    load = null;
    if (response.errorText || await evaluate('location.href') !== url) {
      throw new Error('The isolated test page failed to load');
    }
  }
  return { evaluate, navigate, send };
}
