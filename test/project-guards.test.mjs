import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const html = read('index.html');

test('the package stays dependency-free and uses the built-in runner', () => {
  const manifest = JSON.parse(read('package.json'));
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.equal(Object.hasOwn(manifest, field), false, field);
  }
  assert.equal(manifest.scripts.test, 'node --test');
});

test('the active page policy blocks form navigation and data connections', () => {
  const meta = html.match(/<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>/i)?.[0];
  const directives = meta?.match(/content="([^"]+)"/i)?.[1].split(';').map(value => value.trim());
  assert.ok(directives?.includes("form-action 'none'"));
  assert.ok(directives.includes("connect-src 'none'"));
});

test('the page loads only local classic scripts in dependency order', () => {
  const scripts = Array.from(html.matchAll(/<script\b([^>]*)>/gi), match => match[1]);
  assert.deepEqual(scripts.map(attrs => attrs.match(/src="([^"]+)"/)?.[1]), ['task-store.js', 'app.js']);
  for (const attrs of scripts) assert.doesNotMatch(attrs, /\b(?:module|async)\b/i);
  assert.doesNotMatch(html, /<(?:base|link|img)\b[^>]*(?:src|href)=["'](?:https?:)?\/\//i);
});

test('rendering code avoids interpreting task data as HTML', () => {
  assert.doesNotMatch(read('app.js'), /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
});
