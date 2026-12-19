import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { readFile } from 'node:fs/promises';
import { startServer } from '../server.js';

test('documented CLI reports the actual ephemeral URL and serves the planner', { timeout: 8000 }, async t => {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: new URL('../', import.meta.url), env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(async () => {
    if (child.exitCode !== null || child.signalCode) return;
    const stopped = once(child, 'exit');
    child.kill();
    await stopped;
  });
  const lines = createInterface({ input: child.stdout });
  const [ready] = await once(lines, 'line');
  const url = ready.match(/http:\/\/127\.0\.0\.1:[1-9]\d*$/)?.[0];
  assert.ok(url, 'expected loopback URL with an assigned port');
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), await readFile(new URL('../index.html', import.meta.url), 'utf8'));
});

test('loopback server serves only the planner assets and disables caching', async t => {
  const server = startServer(0);
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const { address, port } = server.address();
  assert.equal(address, '127.0.0.1');
  assert.ok(port > 0);
  const base = `http://${address}:${port}`;
  for (const [path, filename, type] of [
    ['/', 'index.html', 'text/html'],
    ['/index.html', 'index.html', 'text/html'],
    ['/styles.css', 'styles.css', 'text/css'],
    ['/app.js', 'app.js', 'text/javascript'],
    ['/task-store.js', 'task-store.js', 'text/javascript'],
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), type + '; charset=utf-8');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(await response.text(), await readFile(new URL('../' + filename, import.meta.url), 'utf8'));
  }
  const head = await fetch(base + '/index.html', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  for (const path of ['/package.json', '/README.md', '/..%2Fpackage.json', '/server.js', '/EVIDENCE.md',
    '/.private/Daymark-evidence-pack.pdf', '/.private/Daymark-evidence-pack.md', '/.git/config']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404, path);
    await response.text();
  }
  const post = await fetch(base, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
});
