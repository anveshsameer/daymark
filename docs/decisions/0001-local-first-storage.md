Written on 2026-12-19

# Keep task data in the browser

## Retrospective

The brief required local persistence without accounts, downloads or data transmission. The planner serializes tasks under `daily-task-planner.tasks.v1`. The server only delivers static files. Rollover refreshes the display without saving.

The trade-off is browser and origin isolation. Users can lose access when a profile or origin changes. There is no service to restore cleared data. Before a save, the app compares the current value with the last value it read or wrote. That detects stale reads but cannot make simultaneous writes atomic.

See [storage implementation](../../task-store.js) and [launch tests](../../test/launch.test.mjs).
