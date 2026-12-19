import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addTask,
  editTask,
  deleteTask,
  getTasksForFilter,
  getTimeSuggestion,
  loadTasks,
  millisecondsUntilNextDay,
  saveTasks,
  toggleTask,
} from '../task-store.js';

const monday = new Date('2026-12-21T12:00:00');

test('local day delay counts down to midnight and restarts at the boundary', () => {
  assert.equal(millisecondsUntilNextDay(new Date(2026, 11, 21, 23, 59, 30)), 30000);
  assert.ok(millisecondsUntilNextDay(new Date(2026, 11, 22)) > 0);
});

test('creation and edits reject impossible dates before they can be saved', () => {
  const invalid = { title: 'Synthetic', dueDate: '2026-02-30' };
  assert.throws(() => addTask([], invalid, () => 'id'), /date/i);
  assert.throws(() => editTask([{ id: 'a' }], 'a', invalid), /date/i);
});

test('addTask creates a normalized incomplete task with a generated id', () => {
  const task = addTask([], {
    title: '  Plan the challenge project  ',
    priority: 'high',
    dueDate: '2026-12-21',
    estimateMinutes: '25',
  }, () => 'task-1', () => '2026-12-21T12:00:00.000Z');

  assert.deepEqual(task, {
    id: 'task-1',
    title: 'Plan the challenge project',
    priority: 'high',
    dueDate: '2026-12-21',
    estimateMinutes: 25,
    completed: false,
    createdAt: '2026-12-21T12:00:00.000Z',
  });
});

test('addTask rejects a blank title', () => {
  assert.throws(
    () => addTask([], { title: '   ', priority: 'low', dueDate: '' }),
    /Task title is required/,
  );
});

test('the ID generator cannot introduce ambiguous task actions', () => {
  const tasks = [{ id: 'existing' }];
  assert.throws(() => addTask(tasks, { title: 'Synthetic' }, () => 'existing'), /ID/);
});

test('addTask records a missing estimate as null', () => {
  const task = addTask([], { title: 'Decide later', priority: 'low', dueDate: '' }, () => 'task-1', () => 'now');

  assert.equal(task.estimateMinutes, null);
});

test('addTask rejects a non-positive minute estimate', () => {
  assert.throws(
    () => addTask([], { title: 'Estimate me', priority: 'low', dueDate: '', estimateMinutes: '0' }),
    /Estimate must be a positive number of minutes/,
  );
});

test('editTask updates title, priority and due date without changing completion', () => {
  const tasks = [{
    id: 'task-1', title: 'Draft outline', priority: 'medium', dueDate: '',
    estimateMinutes: 15, completed: true, createdAt: '2026-12-20T09:00:00.000Z',
  }];

  const updated = editTask(tasks, 'task-1', {
    title: 'Draft project outline', priority: 'high', dueDate: '2026-12-22', estimateMinutes: '30',
  });

  assert.deepEqual(updated[0], {
    id: 'task-1', title: 'Draft project outline', priority: 'high', dueDate: '2026-12-22', estimateMinutes: 30,
    completed: true, createdAt: '2026-12-20T09:00:00.000Z',
  });
});

test('toggleTask flips a task completion state', () => {
  const tasks = [{ id: 'task-1', title: 'Review', priority: 'low', dueDate: '', completed: false }];

  assert.equal(toggleTask(tasks, 'task-1')[0].completed, true);
  assert.equal(toggleTask(toggleTask(tasks, 'task-1'), 'task-1')[0].completed, false);
});

test('deleteTask removes only the requested task', () => {
  const tasks = [
    { id: 'task-1', title: 'Keep', priority: 'low', dueDate: '', completed: false },
    { id: 'task-2', title: 'Remove', priority: 'high', dueDate: '', completed: false },
  ];

  assert.deepEqual(deleteTask(tasks, 'task-2'), [tasks[0]]);
});

test('today filter includes only tasks due today', () => {
  const tasks = [
    { id: '1', title: 'Today', dueDate: '2026-12-21', completed: false },
    { id: '2', title: 'Tomorrow', dueDate: '2026-12-22', completed: false },
    { id: '3', title: 'No date', dueDate: '', completed: false },
  ];

  assert.deepEqual(getTasksForFilter(tasks, 'today', monday).map((task) => task.id), ['1']);
});

test('overdue filter excludes completed tasks and tasks due today', () => {
  const tasks = [
    { id: '1', title: 'Open overdue', dueDate: '2026-12-20', completed: false },
    { id: '2', title: 'Completed overdue', dueDate: '2026-12-20', completed: true },
    { id: '3', title: 'Today', dueDate: '2026-12-21', completed: false },
  ];

  assert.deepEqual(getTasksForFilter(tasks, 'overdue', monday).map((task) => task.id), ['1']);
});

test('all filter returns every task with incomplete tasks before completed tasks', () => {
  const tasks = [
    { id: '1', title: 'Done', dueDate: '', completed: true },
    { id: '2', title: 'Open', dueDate: '', completed: false },
  ];

  assert.deepEqual(getTasksForFilter(tasks, 'all', monday).map((task) => task.id), ['2', '1']);
});

test('time suggestion ranks overdue work before priority and ignores tasks that do not fit', () => {
  const tasks = [
    { id: '1', title: 'High but later', priority: 'high', dueDate: '2026-12-24', estimateMinutes: 20, completed: false },
    { id: '2', title: 'Overdue medium', priority: 'medium', dueDate: '2026-12-20', estimateMinutes: 25, completed: false },
    { id: '3', title: 'Too long', priority: 'high', dueDate: '2026-12-20', estimateMinutes: 45, completed: false },
    { id: '4', title: 'Completed', priority: 'high', dueDate: '2026-12-20', estimateMinutes: 15, completed: true },
  ];

  assert.equal(getTimeSuggestion(tasks, 30, monday).task.id, '2');
});

test('time suggestion ranks priority within the same urgency group', () => {
  const tasks = [
    { id: '1', title: 'Medium today', priority: 'medium', dueDate: '2026-12-21', estimateMinutes: 20, completed: false },
    { id: '2', title: 'High today', priority: 'high', dueDate: '2026-12-21', estimateMinutes: 25, completed: false },
    { id: '3', title: 'High tomorrow', priority: 'high', dueDate: '2026-12-22', estimateMinutes: 10, completed: false },
  ];

  assert.equal(getTimeSuggestion(tasks, 30, monday).task.id, '2');
});

test('an earlier date breaks a priority tie within future work, even against a shorter task', () => {
  const tasks = [
    { id: 'later', title: 'Later', priority: 'medium', dueDate: '2026-12-24', estimateMinutes: 5, completed: false },
    { id: 'earlier', title: 'Earlier', priority: 'medium', dueDate: '2026-12-22', estimateMinutes: 25, completed: false },
  ];
  assert.equal(getTimeSuggestion(tasks, 30, monday).task.id, 'earlier');
});

test('shorter estimates break ties when urgency, priority and dates are identical', () => {
  const tasks = [
    { id: 'long', title: 'Longer', priority: 'high', dueDate: '2026-12-20', estimateMinutes: 30, completed: false },
    { id: 'short', title: 'Shorter', priority: 'high', dueDate: '2026-12-20', estimateMinutes: 15, completed: false },
  ];
  assert.equal(getTimeSuggestion(tasks, 30, monday).task.id, 'short');
});

test('an older overdue date beats a shorter recent overdue task at equal priority', () => {
  const tasks = [
    { id: 'recent', priority: 'medium', dueDate: '2026-12-19', estimateMinutes: 5, completed: false },
    { id: 'oldest', priority: 'medium', dueDate: '2026-12-18', estimateMinutes: 20, completed: false },
  ];
  assert.equal(getTimeSuggestion(tasks, 30, monday).task.id, 'oldest');
});

test('a complete tie at the time limit preserves input order and never changes the list', () => {
  const task = { title: 'Exact fit', priority: 'low', dueDate: '', estimateMinutes: 15, completed: false };
  const tasks = Object.freeze([{ ...task, id: 'z' }, { ...task, id: 'a' }]);
  assert.equal(getTimeSuggestion(tasks, 15, monday).task.id, 'z');
  assert.equal(getTimeSuggestion([...tasks].reverse(), 15, monday).task.id, 'a');
});

test('time suggestion distinguishes missing estimates from no task that fits', () => {
  const noEstimates = [{ id: '1', title: 'Unestimated', priority: 'high', dueDate: '', estimateMinutes: null, completed: false }];
  const tooLong = [{ id: '2', title: 'Long task', priority: 'high', dueDate: '', estimateMinutes: 45, completed: false }];

  assert.equal(getTimeSuggestion(noEstimates, 30, monday).reason, 'missing-estimates');
  assert.equal(getTimeSuggestion(tooLong, 30, monday).reason, 'no-fit');
});

test('no-fit guidance uses only the shortest open, estimated task', () => {
  const tasks = [
    { estimateMinutes: 2, completed: true },
    { estimateMinutes: null, completed: false },
    { estimateMinutes: 120, completed: false },
    { estimateMinutes: 8, completed: false },
  ];
  assert.deepEqual(getTimeSuggestion(tasks, 5, monday),
    { task: null, reason: 'no-fit', shortestMinutes: 8 });
});

test('saveTasks and loadTasks round-trip a task list through local storage', () => {
  const records = new Map();
  const storage = {
    getItem: (key) => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
  };
  const tasks = [{ id: 'task-1', title: 'Persist me', priority: 'medium', dueDate: '', estimateMinutes: 30, completed: false }];

  saveTasks(storage, tasks);

  assert.deepEqual(loadTasks(storage), tasks);
});

test('loadTasks recovers with an empty list from malformed stored data', () => {
  const storage = { getItem: () => '{this is not JSON}' };

  assert.deepEqual(loadTasks(storage), []);
});

test('loading mixed records keeps usable tasks in order and signals unsafe storage', () => {
  const first = { id: 'a', title: 'Leap day', priority: 'low', dueDate: '2028-02-29', completed: false };
  const last = { ...first, id: 'b', dueDate: '', estimateMinutes: null, completed: true };
  const records = [
    null, false, 'bad', [], {}, first,
    { ...first, id: 'shared' }, { ...first, id: 'shared', title: 'Conflicting ID' },
    { ...first, id: ' ' },
    { ...first, id: 42 },
    { ...first, id: 'c', title: '  ' },
    { ...first, id: 'd', title: {} },
    { ...first, id: 'e', priority: 'urgent' },
    { ...first, id: 'f', completed: 'false' },
    { ...first, id: 'g', dueDate: '2027-02-29' },
    { ...first, id: 'h', dueDate: 'not a date' },
    { ...first, id: 'i', dueDate: 123 },
    { ...first, id: 'j', estimateMinutes: -1 },
    { ...first, id: 'k', estimateMinutes: '15' },
    last,
  ];
  let warnings = 0;
  const loaded = loadTasks({ getItem: () => JSON.stringify(records) }, () => warnings++);
  assert.deepEqual(loaded, [{ ...first, estimateMinutes: null }, last]);
  assert.equal(warnings, 1);
});

test('valid saved tasks from before estimates remain writable and usable', () => {
  const task = { id: 'a', title: 'Legacy', priority: 'high', dueDate: '', completed: false };
  const loaded = loadTasks({ getItem: () => JSON.stringify([task]) }, () => assert.fail('unexpected warning'));
  assert.deepEqual(loaded, [{ ...task, estimateMinutes: null }]);
  assert.equal(getTimeSuggestion(loaded, 30, monday).reason, 'missing-estimates');
});

test('each bad record or conflicting ID triggers one warning and yields no ambiguous task', () => {
  const task = { id: 'a', title: 'Synthetic', priority: 'high', dueDate: '', completed: false };
  for (const records of [
    [null], [1], [{}], [{ ...task, title: undefined }], [{ ...task, priority: 'urgent' }],
    [{ ...task, dueDate: '2026-02-30' }], [{ ...task, estimateMinutes: -5 }],
    [{ ...task, estimateMinutes: '30' }], [{ ...task, completed: 'yes' }], [task, task],
  ]) {
    let warnings = 0;
    const raw = JSON.stringify(records);
    assert.deepEqual(loadTasks({ getItem: () => raw }, () => warnings++), [], raw);
    assert.equal(warnings, 1, raw);
  }
});

test('an empty storage value is flagged as unreadable, unlike a missing key or an empty list', () => {
  for (const [value, expectedWarning] of [['', true], [null, false], ['[]', false], ['[null]', true]]) {
    let warned = false;
    assert.deepEqual(loadTasks({ getItem: () => value }, () => { warned = true; }), []);
    assert.equal(warned, expectedWarning, JSON.stringify(value));
  }
});
