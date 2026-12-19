import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// Copy only runtime and verification inputs. Exclude Git state, logs and profiles.
const files = [
  'index.html', 'styles.css', 'app.js', 'task-store.js', 'package.json', 'server.js',
  'test/task-store.test.mjs', 'test/launch.test.mjs', 'test/project-guards.test.mjs',
  'test/server.test.mjs', 'checks/chrome.mjs', 'checks/smoke.browser.mjs',
];
const copy = await mkdtemp(join(tmpdir(), 'daymark-copy-'));
function run(args, environment) {
  execFileSync(process.execPath, args, {
    cwd: copy, env: { ...process.env, ...environment }, stdio: 'inherit',
  });
}

try {
  for (const file of files) {
    const destination = join(copy, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(new URL('../' + file, import.meta.url), destination);
  }
  for (const TZ of ['UTC', 'America/New_York', 'Pacific/Auckland']) {
    console.log('Clean copy:', process.version, TZ);
    run(['--test'], { TZ });
  }
  console.log('Clean copy: required browser smoke test');
  run(['--test', 'checks/smoke.browser.mjs'], { REQUIRE_BROWSER: '1' });
} finally {
  await rm(copy, { recursive: true, force: true, maxRetries: 3 });
}
