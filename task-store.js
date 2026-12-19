'use strict';

const PRIORITIES = new Set(['low', 'medium', 'high']);
const STORAGE_KEY = 'daily-task-planner.tasks.v1';

function cleanDetails(details) {
  const title = String(details.title ?? '').trim();
  const priority = details.priority ?? 'medium';
  const dueDate = details.dueDate ?? '';
  const estimateMinutes = details.estimateMinutes === '' || details.estimateMinutes == null
    ? null
    : Number(details.estimateMinutes);

  if (!title) {
    throw new Error('Task title is required');
  }
  if (!PRIORITIES.has(priority)) {
    throw new Error('Task priority is invalid');
  }
  if (!isValidDueDate(dueDate)) {
    throw new Error('Enter a valid due date');
  }
  if (estimateMinutes !== null && (!Number.isFinite(estimateMinutes) || estimateMinutes <= 0)) {
    throw new Error('Estimate must be a positive number of minutes');
  }

  return { title, priority, dueDate, estimateMinutes };
}

function createTaskId() {
  // Some browsers restrict randomUUID to secure origins when opening local files.
  return crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
}

/** Create a task without mutating the task list. */
function addTask(tasks, details, createId = createTaskId, now = () => new Date().toISOString()) {
  const cleaned = cleanDetails(details);
  const id = createId();
  if (typeof id !== 'string' || !id.trim() || tasks.some(task => task.id === id)) {
    throw new Error('Could not create a unique task ID. Please try again.');
  }
  const task = {
    id,
    ...cleaned,
    completed: false,
    createdAt: now(),
  };

  return task;
}

/** Update a task's editable fields without mutating the task list. */
function editTask(tasks, id, details) {
  const cleaned = cleanDetails(details);

  return tasks.map((task) => (task.id === id ? { ...task, ...cleaned } : task));
}

/** Toggle a task's completion status without mutating the task list. */
function toggleTask(tasks, id) {
  return tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task));
}

/** Remove a task without mutating the task list. */
function deleteTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function millisecondsUntilNextDay(now = new Date()) {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight - now;
}

/** Return tasks for the active view, keeping incomplete tasks before completed tasks. */
function getTasksForFilter(tasks, filter, today = new Date()) {
  const todayKey = dateKey(today);
  let result = tasks;

  if (filter === 'today') {
    result = tasks.filter((task) => task.dueDate === todayKey);
  } else if (filter === 'overdue') {
    result = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < todayKey);
  }

  return [...result].sort((first, second) => Number(first.completed) - Number(second.completed));
}

function urgencyRank(task, todayKey) {
  if (!task.dueDate) return 3;
  if (task.dueDate < todayKey) return 0;
  if (task.dueDate === todayKey) return 1;
  return 2;
}

function priorityRank(priority) {
  return { high: 0, medium: 1, low: 2 }[priority] ?? 3;
}

/**
 * Pick one unfinished, estimated task that fits the time available.
 * Ranking favours overdue work, then work due today, then priority, then earlier due dates.
 */
function getTimeSuggestion(tasks, availableMinutes, today = new Date()) {
  const available = Number(availableMinutes);
  if (!Number.isFinite(available) || available <= 0) {
    return { task: null, reason: 'invalid-time' };
  }

  const incomplete = tasks.filter((task) => !task.completed);
  if (!incomplete.length) return { task: null, reason: 'no-incomplete' };

  const estimated = incomplete.filter((task) => Number.isFinite(task.estimateMinutes) && task.estimateMinutes > 0);
  if (!estimated.length) return { task: null, reason: 'missing-estimates' };

  const matches = estimated.filter((task) => task.estimateMinutes <= available);
  if (!matches.length) {
    const shortestMinutes = estimated.reduce((min, task) => Math.min(min, task.estimateMinutes), Infinity);
    return { task: null, reason: 'no-fit', shortestMinutes };
  }

  const todayKey = dateKey(today);
  const ranked = [...matches].sort((first, second) => {
    const urgencyDifference = urgencyRank(first, todayKey) - urgencyRank(second, todayKey);
    if (urgencyDifference) return urgencyDifference;
    const priorityDifference = priorityRank(first.priority) - priorityRank(second.priority);
    if (priorityDifference) return priorityDifference;
    const dueDifference = (first.dueDate || '9999-12-31').localeCompare(second.dueDate || '9999-12-31');
    if (dueDifference) return dueDifference;
    return first.estimateMinutes - second.estimateMinutes;
  });

  return { task: ranked[0], reason: null };
}

function isValidDueDate(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    return false;
  }
  // A round trip catches impossible dates that JavaScript rolls into the next month.
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isSavedTask(task) {
  return task !== null && typeof task === 'object' && !Array.isArray(task)
    && typeof task.id === 'string' && task.id.trim() !== ''
    && typeof task.title === 'string' && task.title.trim() !== ''
    && PRIORITIES.has(task.priority)
    && typeof task.completed === 'boolean'
    && isValidDueDate(task.dueDate)
    && (task.estimateMinutes == null || (Number.isFinite(task.estimateMinutes) && task.estimateMinutes > 0));
}

/** Keep the exact source alongside the readable tasks for a pre-save comparison. */
function readTaskSnapshot(storage) {
  let raw;
  let tasks;
  try {
    raw = storage.getItem(STORAGE_KEY) ?? null;
    tasks = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(tasks)) throw new Error('Invalid task list');
  } catch {
    return { tasks: [], issue: 'unreadable' };
  }

  // No member of a duplicate group can be addressed unambiguously by its ID.
  const counts = new Map();
  for (const task of tasks) {
    if (typeof task?.id === 'string') counts.set(task.id, (counts.get(task.id) ?? 0) + 1);
  }
  const valid = tasks
    .filter(task => isSavedTask(task) && counts.get(task.id) === 1)
    .map(task => ({ ...task, estimateMinutes: task.estimateMinutes ?? null }));
  return { raw, tasks: valid, issue: valid.length === tasks.length ? null : 'invalid-records' };
}

function loadTasks(storage, onError) {
  const snapshot = readTaskSnapshot(storage);
  if (snapshot.issue) onError?.(snapshot.issue);
  return snapshot.tasks;
}

/** Refuse to save over unreadable data or changes made since this tab loaded. */
function saveTasks(storage, tasks, expectedRaw) {
  const current = readTaskSnapshot(storage);
  if (current.issue || (expectedRaw !== undefined && current.raw !== expectedRaw)) {
    throw new Error('Saved tasks changed or could not be read');
  }
  const raw = JSON.stringify(tasks);
  storage.setItem(STORAGE_KEY, raw);
  return raw;
}

// Browsers load this as a classic script so file URLs need no module fetch.
// Node's tests import the same functions through CommonJS.
if (typeof module !== 'undefined') {
  module.exports = {
    addTask, editTask, toggleTask, deleteTask, getTasksForFilter,
    getTimeSuggestion, loadTasks, saveTasks, millisecondsUntilNextDay,
  };
}
