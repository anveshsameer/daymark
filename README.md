# Daymark — Daily Task Planner

Have a short gap and too many tasks to choose from? Enter your available time and Daymark suggests one unfinished task that fits. A 15-minute task can fit a 30-minute break. You can still plan without estimating every task.

Daymark is a local-first daily planner for the Build with Codex one-month challenge. Tasks stay in your browser. The included server serves only static files on your computer. The app uses no external services, accounts, or packages.

## Features

- Add, edit, complete, and delete tasks.
- Set high, medium, or low priority, an optional due date, and an optional minute estimate.
- View tasks due today, incomplete overdue tasks, or every task.
- Use **I have time** to pick a window. Tasks need an estimate no longer than the window. Overdue tasks come first, followed by today, future dates, and undated tasks. Within a group, higher priority wins, followed by earlier dates, shorter estimates and finally original list order. If nothing fits, Daymark shows the smallest available window that would work. If even 90 minutes is too short, it shows the shortest open estimate and suggests splitting the work. Missing estimates have a separate prompt.
- The local date, filters and suggestion refresh at midnight and when you return to the tab. This refresh leaves drafts and saved tasks alone.
- Store tasks in this browser's `localStorage` on the current device.
- Responsive layout with keyboard-accessible controls, visible focus states, native form fields, a skip link, a native edit dialog, and live status updates.
- Useful empty states for each list view.

## Run locally

Verified with Node 26.10.0 on macOS. Other Node versions are pending CI verification. No package installation or build step is needed. In a terminal in this project folder, run

```sh
node server.js
```

Keep the command running and [open Daymark](http://127.0.0.1:4173/). Bookmark that exact address and use the same browser profile each time. The server listens only on `127.0.0.1`.

Press Ctrl+C in the terminal to stop the server. If the browser reports “connection refused,” run `node server.js` again and reload the page. If the planner is already running, just open the link. Restarting the server leaves browser storage intact.

For a separate local instance on macOS or Linux, use `PORT=0 node server.js` and open the address it prints. A different port has separate storage. Return to the original address for your usual list.

### Opening the HTML file

Opening `index.html` directly uses ordinary scripts from the same folder. Keep `app.js`, `task-store.js`, and `styles.css` beside it. Browsers handle storage for `file://` differently. **The file and the server use separate task lists.** Use the server link above for repeatable manual testing. If your preview blocks scripts, the page shows startup instructions and hides the form.

### Quick manual check

Use a fresh temporary browser profile and a separate server port for testing. Leave an in-use planner and its storage alone.

1. Add a synthetic task such as “Try the planner” with a 15-minute estimate and no due date. The open count should increase by one, and **All** should show the task without a page reload.
2. Reload and choose **All** again. The task and its estimate should still be there if storage is available. The default **Today** view only shows tasks due today.
3. With just that task open, choose **I have time**. Select 10 minutes to see the empty state, then 15 minutes to see the task. Mark it complete and check that the open count drops.

### Manual verification in the direct file preview

The tester opened `index.html` directly via `file://` and reported that these checks passed with synthetic tasks.

- Added tasks, reloaded the page, and confirmed the tasks were still visible under **All**.
- Edited task titles and priorities, marked tasks complete, and deleted tasks.
- Checked the **Today**, **Overdue**, and **All** filters.
- In **I have time**, saw a task estimated at 15 minutes suggested for a 30-minute window, the no-fit message for a 5-minute window, and the missing-estimate message when estimates were absent.

The tester removed the synthetic tasks afterward. This check covered only that file preview. It did not assess the local server, other browsers, responsive layouts, or how the planner ranks multiple matching tasks.

## Test

From the project folder, run the following in a second terminal. The tests do not require the server.

```sh
npm test
```

The default suite uses Node's built-in runner. It checks task operations, recommendation tie-breaks, storage recovery, simulated clock changes, page constraints and the static server. Launch tests use simulated browser controls and storage. Server tests need permission to bind temporary loopback ports. They leave your normal instance alone.

Two additional commands are available.

- `npm run test:browser` runs a headless smoke test with an installed Chrome or Chromium and a new disposable profile. It uses Node 22+ APIs. Set `CHROME_PATH` to an absolute executable path if needed. Missing Chrome skips the test unless `REQUIRE_BROWSER=1` is set.
- `npm run verify:copy` copies the app and test inputs into an empty temporary folder. It runs the default suite in UTC, America/New_York and Pacific/Auckland, then requires the browser test. It removes its test copy afterward. No package or browser downloads are involved.

The Chrome check verifies add and reload in a disposable file preview with storage separate from the loopback origin. It also exercises keyboard navigation, title validation, focus after midnight, competing recommendations and page width across all filters. It does not test a screen reader.

See [dated test results](docs/04-test-results.md) for the scope of automated Chrome checks and remaining manual checks. A [fresh local clone](docs/07-ship.md) of the first commit passed the suite in three time zones and the isolated Chrome test. The [local evidence index](EVIDENCE.md) connects the eight stages to files and recorded work.

## Data and limitations

The app saves to `localStorage`. Clearing site data, closing a private browsing session, changing browsers, or using another address can make your list unavailable. A hosted copy would have its own storage, separate from the local server or file.

Keep task data, browser profiles and raw Codex records outside the project. The [ignore rules](.gitignore) help prevent accidental staging. Review filenames, contents and [Git identity](docs/07-ship.md#before-the-first-commit) before sharing any history.

If a saved list is partly damaged, the planner shows only valid tasks with unique IDs. Unreadable lists show an empty temporary view. In both cases saving pauses to protect the original data. A warning also appears if storage is unavailable or changes in another tab before a save. **Copy any unsaved changes before reloading.** There is no automatic repair or cross-tab merge. Avoid editing the same list in two tabs at once.

A different path on the same web origin can share the same storage. Use a dedicated origin for a hosted copy and avoid entering sensitive information on shared devices.

There is no sync, backup, collaboration, recurrence, import/export, or notification service. Suggestions rank tasks without reserving calendar time. See [local shipping status](docs/07-ship.md) for what was verified and what still needs owner approval.
