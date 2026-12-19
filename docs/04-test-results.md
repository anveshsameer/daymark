Written on 2026-12-19

# Test results

## Retrospective

The initial local audit found 20 passing tests. During this round, synthetic malformed data reproduced the startup exception. A simulated clock reproduced a stale date, stale lists, stale overdue text and a stale recommendation. Regression tests failed before the corresponding fixes. See [R1](../evidence/records-inventory.md) and the [review log](05-review-log.md).

### Local automated results on 2026-12-19

Node v26.10.0 on macOS 27.2.1. Tests used isolated synthetic data. The live planner and its browser storage were excluded.

| Check | Result | Scope |
| --- | --- | --- |
| [Task store](../test/task-store.test.mjs) | 26 passed | Task operations, date and ID validation, local-day delay, filters, eligibility, independent priority/date/estimate ties, stable order, legacy and malformed storage |
| [Launch](../test/launch.test.mjs) | 13 passed | Node VM with simulated controls, storage and timers. Includes load failures, preserved bytes, stale writes, consecutive midnights, visibility, focus and all four views |
| [Guards](../test/project-guards.test.mjs) | 4 passed | Static checks for package constraints, CSP, script loading and HTML insertion. These checks cannot prove absence of every possible network request. |
| [Server](../test/server.test.mjs) | 2 passed | CLI on a temporary port, exact file contents, loopback binding, content types, no-store, disallowed paths and POST refusal |
| [Clean copy](../checks/verify-copy.mjs) | 45/45 per time zone | Same suite in UTC, America/New_York and Pacific/Auckland. Three runs of the same 45 tests. A separate required Chrome smoke test passed. |

The first sandboxed socket bind was refused. The local tests ran with loopback permission. The clock checks use synthetic dates, including a US daylight-saving boundary. No overnight wait, real laptop sleep or system-clock change was involved.

### Automated browser scope on 2026-12-19

[Chrome smoke test](../checks/smoke.browser.mjs) passed on Chrome 159.0.8154.108, headless, macOS 27.2.1. It used a unique temporary profile and a temporary HTTP origin. It checked add, reload via All, edit, literal markup in a title, focus after save, no fit at 10 minutes, an exact fit at 15, completion, deletion with native confirmation, and the shorter of two matching estimates. It also checked that a malformed record caused a warning and a temporary add left the original string unchanged across reload. Direct file coverage in this test was limited to startup and launch indicators.

| Browser and platform | 375 CSS px | 768 CSS px | 1280 CSS px |
| --- | --- | --- | --- |
| Headless Chrome on macOS | Passed | Passed | Passed |
| Firefox | Unrun | Unrun | Unrun |
| Safari | Unrun | Unrun | Unrun |

### Follow-up on 2026-12-19

The final isolated Chrome run checked horizontal overflow across all four filters and the editor at the three widths above plus 320 CSS px. Keyboard events exercised the skip link, task entry, all filters, missing estimates, the editor, Escape, focus return and Space completion. Chrome exposed the named Edit task dialog in its accessibility tree. Invalid whitespace-only titles triggered native validation in both forms. A simulated day change retained edit focus in All and moved it to Today when the row left that filter.

Synthetic competing tasks exercised the older overdue date, earlier future date and shorter estimate. All 45 Node tests passed again in each clean-copy time zone, plus the expanded browser check.

Firefox was not found at the checked locations. Safari was present but isolated automation could not be confirmed. No browser settings were changed. VoiceOver, real devices, manual ranking and cross-browser interaction, full visual review and a comprehensive accessibility audit remain unverified.

### Earlier manual evidence

The [owner-reported file preview](../README.md#manual-verification-in-the-direct-file-preview) covered add, reload via All, title and priority edits, completion, deletion, Today/Overdue/All, a **15-minute estimate in a 30-minute window**, no fit at five minutes and missing estimates. Synthetic tasks were removed. Browser version, OS and exact execution time for that manual pass were not recorded. It predates this round.

### Fresh local clone · 2026-12-19

From [commit 76cbc3b](07-ship.md), Node v26.10.0 on macOS ran `npm test` with TZ set to UTC, America/New_York and Pacific/Auckland. Each run passed 45/45. With REQUIRE_BROWSER=1, `npm run test:browser` passed 1/1 in Chrome 159.0.8154.108. Zero failures or skips. npm ran offline. The tests used disposable synthetic data, temporary loopback ports and a fresh headless profile. Chrome disabled background networking and blocked external hostname resolution. No system-wide network isolation or packet capture was performed.

### Pre-publication working tree · 2026-12-19

The isolated copy of the updated source passed all 47 tests in each of UTC, America/New_York and Pacific/Auckland on Node v26.10.0. The two additions cover calendar date labels and the shortest eligible estimate when no task fits. The date test also passed separately under Pacific/Apia, including the skipped local day of 2011-12-30. Server checks now include HEAD and refusal of private evidence and Git paths.

Required headless Chrome 159.0.8154.108 passed 1/1. New assertions cover a draft across simulated midnight, Escape focus fallback and unchanged storage, a 160-character title at 320 CSS px, an 8-minute task with a 5-minute window, and a 120-minute task at the largest preset. The disposable file preview added and reloaded a synthetic task independently of the HTTP fixture. No tests failed or skipped in this clean-copy run. The earlier 45-test clone result applies only to the first commit.

### Outstanding checks

Node 22 and 24, Linux and Windows execution, hosted CI, a clean public clone and a released artifact were not tested. See [automation](08-automate.md) and [shipping](07-ship.md).
