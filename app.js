'use strict';

// task-store.js runs first, both from disk and over loopback HTTP.

const form = document.querySelector('#task-form');
const taskList = document.querySelector('#task-list');
const taskCount = document.querySelector('#task-count');
const taskStatus = document.querySelector('#task-status');
const todayLabel = document.querySelector('#today-label');
const emptyState = document.querySelector('#empty-state');
const emptyTitle = document.querySelector('#empty-title');
const emptyCopy = document.querySelector('#empty-copy');
const listRegion = document.querySelector('#task-list-region');
const regularTaskView = document.querySelector('#regular-task-view');
const timeView = document.querySelector('#time-view');
const timeForm = document.querySelector('#time-form');
const availableMinutes = document.querySelector('#available-minutes');
const suggestion = document.querySelector('#suggestion');
const suggestionReason = document.querySelector('#suggestion-reason');
const suggestedTask = document.querySelector('#suggested-task');
const timeEmpty = document.querySelector('#time-empty');
const timeEmptyTitle = document.querySelector('#time-empty-title');
const timeEmptyCopy = document.querySelector('#time-empty-copy');
const dialog = document.querySelector('#edit-dialog');
const editForm = document.querySelector('#edit-form');
const filterButtons = [...document.querySelectorAll('[data-filter]')];

const storageWarning = document.querySelector('#storage-warning');
let storage;
let savedValue;
let tasks = [];
try {
  storage = window.localStorage;
  const snapshot = readTaskSnapshot(storage);
  tasks = snapshot.tasks;
  savedValue = snapshot.raw;
  if (snapshot.issue) disableStorage(snapshot.issue);
} catch {
  // Some browsers throw on access to window.localStorage itself.
  disableStorage();
}
let activeFilter = 'today';
let renderedDay;
let midnightTimer;

function formatToday(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).format(date);
}

function formatDueDate(value) {
  if (!value) return 'No due date';
  // Parse and display the same calendar date, even if the local zone skipped that day.
  return new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(value));
}

function showStatus(message) {
  taskStatus.textContent = '';
  window.setTimeout(() => { taskStatus.textContent = message; }, 20);
}

function disableStorage(reason) {
  // Never overwrite a list that could not be read.
  storage = null;
  if (reason === 'invalid-records') {
    storageWarning.textContent = 'Some saved tasks could not be loaded. Saving is paused to protect the original list. Changes in this tab will be lost on reload.';
  }
  storageWarning.hidden = false;
}

function persist() {
  if (!storage) return;
  try {
    savedValue = saveTasks(storage, tasks, savedValue);
    storageWarning.hidden = true;
  } catch {
    storageWarning.textContent = 'Saved tasks changed or storage is unavailable. Changes in this tab are unsaved. Copy any changes you need before reloading.';
    storageWarning.hidden = false;
  }
}

function emptyContent() {
  if (activeFilter === 'overdue') {
    return ['No overdue tasks.', 'You are caught up on anything past its due date.'];
  }
  if (activeFilter === 'all' && tasks.length) {
    return ['Nothing here yet.', 'Try another view or add a new task above.'];
  }
  if (activeFilter === 'today') {
    return ['Nothing due today.', 'Enjoy the open space, or add a task for today.'];
  }
  return ['A clear slate.', 'Add a task above to begin shaping your day.'];
}

function createTaskElement(task) {
  const item = document.createElement('li');
  item.className = 'task-card';

  const complete = document.createElement('button');
  complete.type = 'button';
  complete.className = `complete-button${task.completed ? ' is-complete' : ''}`;
  complete.dataset.action = 'toggle';
  complete.dataset.id = task.id;
  complete.setAttribute('aria-pressed', String(task.completed));
  complete.setAttribute('aria-label', task.completed ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`);
  complete.textContent = '✓';

  const content = document.createElement('div');
  content.className = 'task-content';
  const title = document.createElement('p');
  title.className = 'task-title';
  title.textContent = task.title;
  const details = document.createElement('p');
  details.className = 'task-details';
  const priority = document.createElement('span');
  priority.className = `priority priority-${task.priority}`;
  priority.textContent = `${task.priority} priority`;
  details.append(priority);
  if (Number.isFinite(task.estimateMinutes) && task.estimateMinutes > 0) {
    const estimate = document.createElement('span');
    estimate.textContent = `${task.estimateMinutes} min`;
    details.append(estimate);
  }
  if (task.dueDate) {
    const due = document.createElement('span');
    const isOverdue = !task.completed && task.dueDate < renderedDay;
    due.className = isOverdue ? 'due-overdue' : '';
    due.textContent = isOverdue ? `Overdue · ${formatDueDate(task.dueDate)}` : `Due ${formatDueDate(task.dueDate)}`;
    details.append(due);
  }
  content.append(title, details);

  const actions = document.createElement('div');
  actions.className = 'task-actions';
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'text-button';
  edit.dataset.action = 'edit';
  edit.dataset.id = task.id;
  edit.textContent = 'Edit';
  edit.setAttribute('aria-label', `Edit ${task.title}`);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'text-button delete-button';
  remove.dataset.action = 'delete';
  remove.dataset.id = task.id;
  remove.textContent = 'Delete';
  remove.setAttribute('aria-label', `Delete ${task.title}`);
  actions.append(edit, remove);
  item.append(complete, content, actions);
  return item;
}

function renderTimeSuggestion(now) {
  const minutes = Number(availableMinutes.value);
  const result = getTimeSuggestion(tasks, minutes, now);
  suggestion.hidden = !result.task;
  timeEmpty.hidden = Boolean(result.task);
  suggestedTask.replaceChildren();

  if (result.task) {
    suggestionReason.textContent = `Fits within ${minutes} minutes. Ranked by urgency, priority, and due date.`;
    suggestedTask.append(createTaskElement(result.task));
    return;
  }

  if (result.reason === 'no-fit') {
    const next = Array.from(availableMinutes.options, option => Number(option.value))
      .find(value => value >= result.shortestMinutes);
    timeEmptyTitle.textContent = `Nothing fits in ${minutes} minutes.`;
    timeEmptyCopy.textContent = next
      ? `Try ${next} minutes when you have more time, or add a shorter task.`
      : `Your shortest estimated open task takes ${result.shortestMinutes} minutes. Try splitting it into smaller tasks.`;
    return;
  }

  const messages = {
    'missing-estimates': [
      'Estimates make this view work.',
      'Add minutes to an open task with Edit, then come back when you have time.',
    ],
    'no-incomplete': [
      'No open tasks to suggest.',
      'Add a task when something new needs your attention.',
    ],
    'invalid-time': [
      'Choose a time window.',
      'Select how many minutes you have, then we will find a fitting task.',
    ],
  };
  const [heading, copy] = messages[result.reason];
  timeEmptyTitle.textContent = heading;
  timeEmptyCopy.textContent = copy;
}

function render(now = new Date()) {
  renderedDay = dateKey(now);
  todayLabel.textContent = formatToday(now);
  const isTimeView = activeFilter === 'time';
  const visibleTasks = isTimeView ? [] : getTasksForFilter(tasks, activeFilter, now);
  const incompleteCount = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${incompleteCount} ${incompleteCount === 1 ? 'task' : 'tasks'} open`;
  regularTaskView.hidden = isTimeView;
  timeView.hidden = !isTimeView;
  if (isTimeView) {
    renderTimeSuggestion(now);
  } else {
    taskList.replaceChildren(...visibleTasks.map(createTaskElement));
    emptyState.hidden = visibleTasks.length > 0;

    if (!visibleTasks.length) {
      const [heading, copy] = emptyContent();
      emptyTitle.textContent = heading;
      emptyCopy.textContent = copy;
    }
  }
  listRegion.setAttribute('aria-busy', 'false');

  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function restoreTaskFocus(id, action) {
  const list = activeFilter === 'time' ? suggestedTask : taskList;
  const button = [...list.querySelectorAll('button[data-action]')]
    .find(control => control.dataset.id === id && control.dataset.action === action);
  // Completion, a changed date or deletion can remove the task from this view.
  const fallback = filterButtons.find(control => control.dataset.filter === activeFilter);
  (button ?? fallback).focus();
}

function openEditor(task) {
  editForm.elements.id.value = task.id;
  editForm.elements.title.value = task.title;
  editForm.elements.priority.value = task.priority;
  editForm.elements.dueDate.value = task.dueDate;
  editForm.elements.estimateMinutes.value = task.estimateMinutes ?? '';
  dialog.showModal();
  editForm.elements.title.focus();
}

function refreshDay() {
  const now = new Date();
  if (dateKey(now) !== renderedDay) {
    const focused = document.activeElement?.dataset;
    render(now);
    if (focused?.action && focused.id) restoreTaskFocus(focused.id, focused.action);
  }

  // The next local day can be fewer or more than 24 hours away.
  window.clearTimeout(midnightTimer);
  midnightTimer = window.setTimeout(refreshDay, millisecondsUntilNextDay(now));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const details = Object.fromEntries(new FormData(form));
  try {
    const task = addTask(tasks, details);
    tasks = [...tasks, task];
    persist();
    form.reset();
    form.elements.priority.value = 'medium';
    activeFilter = task.dueDate === dateKey() ? 'today' : 'all';
    render();
    showStatus(`Added ${task.title}.`);
    form.elements.title.focus();
  } catch (error) {
    showStatus(error.message);
    form.elements.title.focus();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    render();
    showStatus(activeFilter === 'time' ? 'Showing the I have time view.' : `Showing ${button.textContent.toLowerCase()} tasks.`);
  });
});

timeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
  showStatus('Updated your time-fit suggestion.');
});

availableMinutes.addEventListener('change', () => {
  if (activeFilter === 'time') render();
});

listRegion.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const task = tasks.find((item) => item.id === button.dataset.id);
  if (!task) return;

  if (button.dataset.action === 'toggle') {
    tasks = toggleTask(tasks, task.id);
    persist();
    render();
    restoreTaskFocus(task.id, 'toggle');
    showStatus(task.completed ? `Marked ${task.title} incomplete.` : `Completed ${task.title}.`);
  }
  if (button.dataset.action === 'edit') openEditor(task);
  if (button.dataset.action === 'delete') {
    if (window.confirm(`Delete “${task.title}”? This cannot be undone.`)) {
      tasks = deleteTask(tasks, task.id);
      persist();
      render();
      restoreTaskFocus(task.id, 'delete');
      showStatus(`Deleted ${task.title}.`);
    }
  }
});

editForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const details = Object.fromEntries(new FormData(editForm));
  try {
    tasks = editTask(tasks, details.id, details);
    persist();
    dialog.close();
    render();
    restoreTaskFocus(details.id, 'edit');
    showStatus('Task updated.');
  } catch (error) {
    showStatus(error.message);
    editForm.elements.title.focus();
  }
});

function cancelEdit(event) {
  event.preventDefault();
  dialog.close();
  // A day refresh can replace the original button while the editor is open.
  restoreTaskFocus(editForm.elements.id.value, 'edit');
}

dialog.addEventListener('cancel', cancelEdit);
document.querySelector('#close-dialog').addEventListener('click', cancelEdit);
document.querySelector('#cancel-edit').addEventListener('click', cancelEdit);

// Suspended tabs may miss their timer. Catch up without saving or resetting forms.
window.addEventListener('focus', refreshDay);
window.addEventListener('pageshow', refreshDay);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshDay();
});
refreshDay();
document.querySelector('#file-note').hidden = location.protocol !== 'file:';
document.querySelector('#planner').hidden = false;
document.querySelector('#launch-help').hidden = true;
