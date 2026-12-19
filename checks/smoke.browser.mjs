import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { startServer } from '../server.js';
import { findBrowser, launch } from './chrome.mjs';

test('Daymark in a disposable Chrome profile', { timeout: 35000 }, async t => {
  const executable = await findBrowser();
  if (!executable) {
    if (process.env.REQUIRE_BROWSER === '1') assert.fail('Chrome required but unavailable');
    return t.skip('No installed Chrome or Chromium found. Set CHROME_PATH to an executable.');
  }
  const server = startServer(0);
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const { navigate, evaluate, send } = await launch(executable, t);
  async function press(key, shift = false) {
    const code = { Tab: 9, Enter: 13, Escape: 27, Space: 32 }[key];
    for (const type of ['keyDown', 'keyUp']) {
      await send('Input.dispatchKeyEvent', {
        type, code: key, key: key === 'Space' ? ' ' : key, windowsVirtualKeyCode: code,
        modifiers: shift ? 8 : 0, text: type === 'keyDown' && key === 'Enter' ? '\r' : '',
      });
    }
  }
  async function tabTo(selector) {
    for (let i = 0; i < 25; i++) {
      await press('Tab');
      if (await evaluate(`document.activeElement.matches('${selector}')`)) return;
    }
    assert.fail('Tab could not reach ' + selector);
  }
  const read = selector => evaluate(`document.querySelector('${selector}').textContent`);
  const click = selector => evaluate(`document.querySelector('${selector}').click()`);
  const selectTime = minutes => evaluate(`{
    const field = document.querySelector('#available-minutes');
    field.value = '${minutes}';
    field.dispatchEvent(new Event('change'));
  }`);
  const add = (title, minutes) => evaluate(`{
    document.querySelector('#task-title').value = ${JSON.stringify(title)};
    document.querySelector('#task-estimate').value = '${minutes}';
    document.querySelector('#task-form').requestSubmit();
  }`);

  await navigate(url);
  assert.equal(await evaluate('localStorage.length'), 0, 'expected a fresh test origin');
  assert.equal(await evaluate('document.querySelector("#planner").hidden'), false);
  await press('Tab');
  assert.ok(await evaluate('document.activeElement.matches(".skip-link:focus-visible")'));
  await press('Enter');
  await press('Tab');
  assert.equal(await evaluate('document.activeElement.id'), 'task-title');
  await send('Input.insertText', { text: '   ' });
  await press('Enter');
  assert.ok(await evaluate('document.activeElement.validationMessage.length > 0'), 'blank add feedback');
  await send('Input.insertText', { text: 'Keyboard task' });
  await press('Enter');
  await tabTo('[data-filter=today]');
  for (const filter of ['today', 'overdue', 'all', 'time']) {
    if (filter !== 'today') await press('Tab');
    await press('Enter');
    assert.equal(await evaluate('document.querySelector("[data-filter][aria-pressed=true]").dataset.filter'), filter);
  }
  assert.match(await read('#time-empty-title'), /Estimates/);
  await press('Tab', true);
  await press('Enter');
  await tabTo('[data-action=edit]');
  await press('Enter');
  assert.equal(await evaluate('document.activeElement.id'), 'edit-task-title');
  await evaluate('document.activeElement.value = "   "; document.querySelector("#edit-form").requestSubmit()');
  assert.ok(await evaluate('document.activeElement.validationMessage.length > 0'), 'blank edit feedback');
  await send('Input.insertText', { text: 'Corrected' });
  assert.ok(await evaluate('document.activeElement.validity.valid'));
  const tree = (await send('Accessibility.getFullAXTree')).nodes;
  assert.ok(tree.some(n => n.role?.value === 'dialog' && n.name?.value === 'Edit task'));
  await press('Escape');
  assert.equal(await evaluate('document.activeElement.dataset.action'), 'edit');
  await press('Tab', true);
  await press('Space');
  assert.equal(await read('#task-count'), '0 tasks open');
  t.diagnostic('Keyboard skip, add, filters, missing estimate, edit dialog, Escape, focus return and completion passed');
  // Reset only the synthetic fixture on this disposable, initially empty origin.
  assert.equal(await evaluate('location.origin'), new URL(url).origin);
  await evaluate("localStorage.setItem('daily-task-planner.tasks.v1', '[]')");
  await navigate(url);
  await add('Try the planner', 15);
  assert.equal(await read('#task-count'), '1 task open');
  assert.equal(await read('#task-list .task-title'), 'Try the planner');
  await navigate(url);
  await click('[data-filter="all"]');
  assert.equal(await read('#task-list .task-title'), 'Try the planner');
  assert.match(await read('#task-list .task-details'), /15 min/);
  await evaluate('document.querySelector("#task-list [data-action=edit]").focus()');
  await click('#task-list [data-action=edit]');
  assert.equal(await evaluate('document.activeElement.id'), 'edit-task-title');
  await evaluate(`{
    document.querySelector('#edit-task-title').value = 'Try <b>editing</b>';
    document.querySelector('#edit-task-priority').value = 'high';
    document.querySelector('#edit-form').requestSubmit();
  }`);
  assert.equal(await read('#task-list .task-title'), 'Try <b>editing</b>');
  assert.equal(await evaluate('document.querySelector("#task-list .task-title").childElementCount'), 0);
  assert.equal(await evaluate('document.activeElement.dataset.action'), 'edit', 'restore focus after save');
  await click('[data-filter="time"]');
  await selectTime(10);
  assert.match(await read('#time-empty-title'), /Nothing fits in 10 minutes/);
  assert.match(await read('#time-empty-copy'), /15 minutes/);
  await selectTime(15);
  assert.equal(await read('#suggested-task .task-title'), 'Try <b>editing</b>');
  await click('#suggested-task .complete-button');
  assert.equal(await read('#task-count'), '0 tasks open');
  assert.equal(await evaluate('document.activeElement.dataset.filter'), 'time');
  await click('[data-filter="all"]');
  await click('#task-list .delete-button');
  assert.equal(await evaluate('document.querySelector("#task-list").childElementCount'), 0);
  assert.equal(await evaluate('document.activeElement.dataset.filter'), 'all');
  t.diagnostic('Loopback add, reload, All, edit, text rendering, focus, 10/15-minute choices, completion and deletion passed');

  await add('Longer', 25);
  await add('Shorter', 10);
  await click('[data-filter="time"]');
  await selectTime(30);
  assert.equal(await read('#suggested-task .task-title'), 'Shorter');
  for (const width of [320, 375, 768, 1280]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 850, deviceScaleFactor: 1, mobile: false });
    for (const filter of ['today', 'overdue', 'all', 'time']) {
      await click('[data-filter="' + filter + '"]');
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'), filter + ' overflow at ' + width);
    }
    await click('#suggested-task [data-action=edit]');
    assert.ok(await evaluate('document.querySelector("dialog").scrollWidth <= document.querySelector("dialog").clientWidth'), 'dialog overflow at ' + width);
    await press('Escape');
    t.diagnostic('No horizontal overflow across filters and editor at ' + width + ' CSS px');
  }

  // Only the new loopback origin in this process can receive a synthetic fixture.
  assert.equal(await evaluate('location.href'), url);
  const key = 'daily-task-planner.tasks.v1';
  const fixture = [
    ['Later', '2026-12-24', 5], ['Earlier', '2026-12-22', 25],
    ['Recent', '2026-12-20', 10], ['Oldest', '2026-12-18', 20],
  ].map(([title, dueDate, estimateMinutes]) => ({
    id: title, title, dueDate, estimateMinutes, completed: false, priority: 'medium',
  }));
  await evaluate(`localStorage.setItem('${key}', ${JSON.stringify(JSON.stringify(fixture))})`);
  await navigate(url);
  const setDay = day => evaluate(`{
    window.originalDate ??= Date;
    window.Date = class extends originalDate {
      constructor(...args) { super(...(args.length ? args : [2026, 11, ${day}, 12])); }
    };
    window.dispatchEvent(new Event('focus'));
  }`);
  await setDay(21);
  await click('[data-filter=time]');
  assert.equal(await read('#suggested-task .task-title'), 'Oldest');
  await click('#suggested-task .complete-button');
  await click('#suggested-task .complete-button');
  assert.equal(await read('#suggested-task .task-title'), 'Earlier');
  await click('[data-filter=all]');
  await evaluate('document.querySelector("#task-list [data-action=edit]").focus()');
  await setDay(22);
  assert.equal(await evaluate('document.activeElement.dataset.action'), 'edit', 'midnight focus');
  await click('[data-filter=today]');
  await evaluate('document.querySelector("#task-list [data-action=edit]").focus()');
  await setDay(23);
  assert.equal(await evaluate('document.activeElement.dataset.filter'), 'today');
  t.diagnostic('Overdue and future ranking, midnight focus retention and fallback passed');

  await setDay(24);
  const beforeEdit = await evaluate(`localStorage.getItem('${key}')`);
  await evaluate('document.querySelector("#task-list [data-action=edit]").focus()');
  await press('Enter');
  await evaluate('document.activeElement.value = "Draft across midnight"');
  await setDay(25);
  assert.equal(await evaluate('document.activeElement.value'), 'Draft across midnight');
  await press('Escape');
  assert.equal(await evaluate('document.activeElement.dataset.filter'), 'today');
  assert.equal(await evaluate(`localStorage.getItem('${key}')`), beforeEdit);

  await evaluate(`localStorage.setItem('${key}', '[]')`);
  await navigate(url);
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 850, deviceScaleFactor: 1, mobile: false });
  await add('W'.repeat(160), 120);
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 320);
  await click('[data-filter=time]');
  await selectTime(90);
  assert.match(await read('#time-empty-copy'), /120 minutes/);
  await add('Short gap', 8);
  await click('[data-filter=time]');
  await selectTime(5);
  assert.match(await read('#time-empty-copy'), /10 minutes/);
  await selectTime(10);
  assert.equal(await read('#suggested-task .task-title'), 'Short gap');
  t.diagnostic('Editor rollover, long title and no-fit guidance passed');
  const damaged = '[{"id":"a"}]';
  await evaluate(`localStorage.setItem('${key}', ${JSON.stringify(damaged)})`);
  await navigate(url);
  assert.equal(await evaluate('document.querySelector("#storage-warning").hidden'), false);
  await add('Temporary', 15);
  assert.equal(await read('#task-count'), '1 task open');
  assert.equal(await evaluate(`localStorage.getItem('${key}')`), damaged);
  await navigate(url);
  assert.equal(await evaluate(`localStorage.getItem('${key}')`), damaged);
  assert.equal(await read('#task-count'), '0 tasks open');
  t.diagnostic('Malformed test data survived temporary changes and reload unchanged');

  const fileURL = new URL('../index.html', import.meta.url).href;
  await navigate(fileURL);
  for (const [id, hidden] of [['planner', false], ['launch-help', true], ['file-note', false]]) {
    assert.equal(await evaluate(`document.getElementById('${id}').hidden`), hidden, id);
  }
  assert.equal(await evaluate(`localStorage.getItem('${key}')`), null);
  await add('File fixture', 15);
  assert.equal(await evaluate('location.href'), fileURL);
  await navigate(fileURL);
  await click('[data-filter=all]');
  assert.equal(await read('#task-list .task-title'), 'File fixture');
  await navigate(url);
  assert.equal(await evaluate(`localStorage.getItem('${key}')`), damaged);
  t.diagnostic('Direct file add and reload passed independently of loopback storage');
});
