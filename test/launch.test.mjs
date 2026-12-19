import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createContext, runInContext } from 'node:vm';

const page = new URL('../index.html', import.meta.url);
const html = readFileSync(page, 'utf8');

// Each VM gets its own clock and timer queue. No real timers or system clock changes.
function makeClock(start = '2026-12-21T12:00:00') {
  let now = new Date(start).getTime();
  const timers = new Map();
  return {
    Date: class extends Date {
      constructor(...args) { super(...(args.length ? args : [now])); }
      static now() { return now; }
    },
    setTimeout(callback, delay) {
      const id = Symbol();
      timers.set(id, { callback, due: now + delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    advanceTo(time, { suspended = false } = {}) {
      now = new Date(time).getTime();
      if (suspended) return;
      for (const [id, timer] of [...timers]) {
        if (timer.due > now) continue;
        timers.delete(id);
        timer.callback();
      }
    },
  };
}

// Node has no DOM. Supply just the controls used by these interactions.
function element() {
  return Object.assign(new EventTarget(), {
    dataset: {}, children: [], value: '', textContent: '',
    setAttribute() {}, focus() {}, classList: { toggle() {} },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
  });
}

function openFile(getStorage, { crypto = webcrypto, clock = makeClock() } = {}) {
  const controls = new Map();
  for (const [, tag, id] of html.matchAll(/<([^>]*?\bid="([^"]+)"[^>]*)>/g)) {
    controls.set('#' + id, Object.assign(element(), { hidden: /\bhidden\b/.test(tag) }));
  }
  const find = selector => controls.get(selector);
  const filters = [];
  for (const [, filter] of html.matchAll(/data-filter="([^"]+)"/g)) {
    const button = element();
    button.dataset.filter = filter;
    filters.push(button);
    controls.set(`[data-filter="${filter}"]`, button);
  }
  const document = Object.assign(new EventTarget(), {
    querySelector: find, querySelectorAll: selector => selector === '[data-filter]' ? filters : [],
    createElement: element, hidden: false,
  });
  const windowEvents = new EventTarget();
  controls.set('document', document);
  controls.set('window', windowEvents);
  const form = find('#task-form');
  form.elements = { title: find('#task-title'), priority: find('#task-priority') };
  form.reset = () => { form.elements.title.value = ''; };
  const context = createContext({
    document, crypto, location: page, Date: clock.Date,
    setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    addEventListener: windowEvents.addEventListener.bind(windowEvents),
    FormData: class {
      constructor(form) {
        return [['title', form.elements.title.value], ['priority', 'medium'], ['estimateMinutes', '15']];
      }
    },
  });
  context.window = context;
  Object.defineProperty(context, 'localStorage', { get: getStorage });

  // Model file browsers which allow sibling classic scripts but block module fetches.
  for (const [, attrs, src] of html.matchAll(/<script\b([^>]*?\bsrc="([^"]+)"[^>]*)>/g)) {
    if (/type="module"/.test(attrs)) continue;
    const script = new URL(src, page);
    assert.equal(script.protocol, 'file:');
    runInContext(readFileSync(script, 'utf8'), context, { filename: src });
  }
  return find;
}

function submitTask(find, expectedCount = 1) {
  find('#task-title').value = 'Synthetic launch check';
  const submit = new Event('submit', { cancelable: true });
  find('#task-form').dispatchEvent(submit);
  assert.ok(submit.defaultPrevented, 'Add must not navigate or put form fields in the URL');
  assert.equal(find('#task-count').textContent, `${expectedCount} ${expectedCount === 1 ? 'task' : 'tasks'} open`);
  assert.equal(find('#task-list').children.length, expectedCount);
}

test('opening index.html directly supports adding a task and reloading it', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  const find = openFile(() => storage);
  submitTask(find);
  assert.equal(find('#planner').hidden, false);
  assert.equal(find('#launch-help').hidden, true);
  assert.equal(openFile(() => storage)('#task-count').textContent, '1 task open');
});

test('denied access to localStorage still allows in-memory use with a visible warning', () => {
  const find = openFile(() => { throw new Error('Storage denied'); });
  submitTask(find);
  assert.equal(find('#storage-warning').hidden, false);
  assert.equal(find('#planner').hidden, false);
});

test('file contexts without crypto.randomUUID can still add tasks', () => {
  const storage = { getItem: () => null, setItem() {} };
  submitTask(openFile(() => storage, { crypto: { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) } }));
});

test('unreadable saved data is preserved when adding a temporary task', () => {
  let contents = '{broken';
  const find = openFile(() => ({
    getItem: () => contents,
    setItem(key, value) { contents = value; },
  }));
  submitTask(find);
  assert.equal(find('#storage-warning').hidden, false);
  assert.equal(contents, '{broken');
});

test('bad records cannot break startup or cause the original list to be overwritten', () => {
  const task = { id: 'ok', title: 'Keep me', priority: 'low', dueDate: '', completed: false };
  const original = JSON.stringify([null, task, { ...task, id: 'bad', dueDate: 'oops' }]);
  let contents = original;
  const find = openFile(() => ({
    getItem: () => contents,
    setItem(key, value) { contents = value; },
  }));
  assert.equal(find('#planner').hidden, false);
  assert.equal(find('#task-count').textContent, '1 task open');
  assert.equal(find('#storage-warning').hidden, false);
  submitTask(find, 2);
  assert.equal(contents, original);
  assert.equal(find('#storage-warning').hidden, false);
});

test('a list with only an incomplete record is left byte-for-byte intact', () => {
  const original = '[{"id":"a"}]';
  let contents = original;
  const find = openFile(() => ({
    getItem: () => contents,
    setItem(key, value) { contents = value; },
  }));
  assert.equal(find('#storage-warning').hidden, false);
  submitTask(find);
  assert.equal(contents, original);
});

test('a failed write leaves the task visible and the storage warning on screen', () => {
  const find = openFile(() => ({
    getItem: () => null,
    setItem() { throw new Error('Storage full'); },
  }));
  submitTask(find);
  assert.equal(find('#storage-warning').hidden, false);
});

test('a different or newly damaged list cannot be overwritten by an older open tab', () => {
  for (const changed of ['[{"id":"a"}]', '{broken', '[null]', '[]']) {
    let contents = null;
    const find = openFile(() => ({
      getItem: () => contents,
      setItem(key, value) { contents = value; },
    }));
    contents = changed;
    submitTask(find);
    assert.equal(contents, changed);
    assert.equal(find('#storage-warning').hidden, false);
  }
});

function openDatedTasks(clock, dates) {
  const tasks = dates.map((dueDate, index) => ({
    id: String(index), title: dueDate, dueDate, completed: false,
    priority: index === 0 ? 'low' : 'high', estimateMinutes: 15,
  }));
  const writes = [];
  const find = openFile(() => ({
    getItem: () => JSON.stringify(tasks),
    setItem: (key, value) => writes.push(value),
  }), { clock });
  return { find, writes };
}

function titles(list) {
  return list.children.map(item => {
    const content = item.children.find(child => child.className === 'task-content');
    return content.children.find(child => child.className === 'task-title').textContent;
  });
}

test('due labels preserve the stored calendar day and years below 100', () => {
  const dates = ['0099-06-01', '2011-12-30'];
  const { find, writes } = openDatedTasks(makeClock(), dates);
  find('[data-filter="all"]').dispatchEvent(new Event('click'));
  const formatter = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const cards = find('#task-list').children;
  dates.forEach((value, i) => {
    const details = cards[i].children[1].children[1];
    assert.equal(details.children.at(-1).textContent, 'Overdue · ' + formatter.format(new Date(value)));
  });
  assert.deepEqual(writes, []);
});

test('local midnight updates the date and Today list on consecutive days without saving', () => {
  const clock = makeClock('2026-12-31T23:59:59.900');
  const { find, writes } = openDatedTasks(clock, ['2026-12-31', '2027-01-01', '2027-01-02']);
  const label = find('#today-label');
  const before = label.textContent;
  const list = find('#task-list');
  assert.deepEqual(titles(list), ['2026-12-31']);
  find('#task-title').value = 'Unsaved draft';

  clock.advanceTo('2027-01-01T00:00:00');
  assert.notEqual(label.textContent, before);
  assert.equal(label.textContent, new Date(2027, 0, 1).toLocaleDateString(undefined, { dateStyle: 'full' }));
  assert.deepEqual(titles(list), ['2027-01-01']);
  clock.advanceTo('2027-01-02T00:00:00');
  assert.deepEqual(titles(list), ['2027-01-02']);
  assert.equal(find('#task-title').value, 'Unsaved draft');
  assert.deepEqual(writes, []);
});

test('returning to a suspended tab catches up the Overdue view and keeps the active filter', () => {
  const clock = makeClock('2026-12-21T18:00:00');
  const { find, writes } = openDatedTasks(clock, ['2026-12-21', '2026-12-22']);
  find('[data-filter="overdue"]').dispatchEvent(new Event('click'));
  assert.deepEqual(titles(find('#task-list')), []);
  const before = find('#today-label').textContent;
  clock.advanceTo('2026-12-23T09:00:00', { suspended: true });
  find('document').hidden = true;
  find('document').dispatchEvent(new Event('visibilitychange'));
  assert.equal(find('#today-label').textContent, before);
  find('document').hidden = false;
  find('document').dispatchEvent(new Event('visibilitychange'));
  assert.equal(find('#today-label').textContent, new Date(2026, 11, 23).toLocaleDateString(undefined, { dateStyle: 'full' }));
  assert.deepEqual(titles(find('#task-list')), ['2026-12-21', '2026-12-22']);
  assert.deepEqual(writes, []);
});

test('the next refresh follows local midnight even across a daylight saving change', () => {
  const clock = makeClock('2026-03-08T00:00:00');
  const { find } = openDatedTasks(clock, ['2026-03-08', '2026-03-09']);
  clock.advanceTo('2026-03-08T23:59:59');
  assert.deepEqual(titles(find('#task-list')), ['2026-03-08']);
  clock.advanceTo('2026-03-09T00:00:00');
  assert.deepEqual(titles(find('#task-list')), ['2026-03-09']);
});

test('I have time refreshes when a lower-priority future task becomes due today', () => {
  const clock = makeClock('2026-12-21T23:59:59');
  const { find, writes } = openDatedTasks(clock, ['2026-12-22', '2026-12-23']);
  find('#available-minutes').value = '30';
  find('[data-filter="time"]').dispatchEvent(new Event('click'));
  assert.deepEqual(titles(find('#suggested-task')), ['2026-12-23']);
  clock.advanceTo('2026-12-22T00:00:00');
  assert.deepEqual(titles(find('#suggested-task')), ['2026-12-22']);
  assert.equal(find('#available-minutes').value, '30');
  assert.deepEqual(writes, []);
});

test('focus after sleep updates overdue labels in All without rebuilding them on same-day focus', () => {
  const clock = makeClock('2026-03-08T13:00:00');
  const { find } = openDatedTasks(clock, ['2026-03-08']);
  find('[data-filter="all"]').dispatchEvent(new Event('click'));
  const list = find('#task-list');
  const card = list.children[0];
  find('window').dispatchEvent(new Event('focus'));
  assert.equal(list.children[0], card);
  clock.advanceTo('2026-03-09T08:00:00', { suspended: true });
  find('window').dispatchEvent(new Event('focus'));
  const details = list.children[0].children[1].children[1];
  assert.ok(details.children.some(detail => detail.textContent.startsWith('Overdue')));
});
