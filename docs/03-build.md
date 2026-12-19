Written on 2026-12-19

# Build

## Retrospective

The first implementation separated task operations from browser controls. A follow-up added estimates and a single recommendation. A file-launch report then led to replacing module loading with two classic scripts. These changes predate any local commit. See [R1](../evidence/records-inventory.md).

| Component | Responsibility and boundary |
| --- | --- |
| [task-store.js](../task-store.js) | Validate task inputs, load readable records, compute local dates and rank matches without touching the DOM. The browser supplies storage. |
| [app.js](../app.js) | Render titles as text, maintain filters and forms, and warn when changes are temporary. A timer targets the next local midnight. Focus, page restoration and visibility events catch up after sleep. |
| [index.html](../index.html) and [styles.css](../styles.css) | Provide labeled controls, a native edit dialog, focus indicators, responsive layouts, launch guidance and empty states. |
| [server.js](../server.js) | Serve four static files through five allowed paths on IPv4 loopback. The default port is 4173. Zero asks the OS for a temporary port. |

The improvement round added record validation, safe handling of duplicate IDs, a check for changes between loading and saving, and focus restoration after list actions. [Review findings](05-review-log.md) explain how the changes were checked.

Decisions cover [storage](decisions/0001-local-first-storage.md), [classic scripts](decisions/0002-classic-scripts-no-dependencies.md) and [damaged lists](decisions/0003-reject-malformed-saved-lists.md).
