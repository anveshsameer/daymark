Written on 2026-12-19

# Focused review

## Retrospective

The earlier read-only audit and the improvement review are in the same project session, [R1](../evidence/records-inventory.md), in turns T5 and T6. The improvement review followed the data path from stored bytes to rendering, edits and persistence, then checked date refresh, comparator fixtures, launch paths and browser focus. This was an in-session review. A separate read-only review followed in R2. No finding has an associated commit.

| Finding | Decision and evidence |
| --- | --- |
| A null array member crashed the Today filter. An empty string could be mistaken for an empty list. | Validate every record, separate absent and unreadable storage, retain only unambiguous usable entries, and pause writes after a bad read. [Decision 3](decisions/0003-reject-malformed-saved-lists.md) |
| A value changed after page load could be replaced by a stale tab. | A synthetic test first reproduced the overwrite. Compare against the last read or successful write before saving. Keep unsaved changes visible on conflict. [Launch tests](../test/launch.test.mjs) |
| Calendar input and generated IDs could produce records that the upgraded loader would reject. | Reject impossible dates and duplicate generated IDs at creation. Retain the task-list argument because it now prevents collisions. [Task tests](../test/task-store.test.mjs) |
| The date label only updated on load. Returning from sleep could leave stale recommendations and filters. | Schedule the next local midnight and catch up on return. Preserve drafts and avoid writes. The clock queue replaces the old immediate timeout stub. [App](../app.js) |
| The original ranking test claimed a date tie-break but compared today against tomorrow. | Rename it for priority. Add equal-urgency comparisons and check mutations below. |
| The server ignored PORT=0 and allowed methods beyond static reads. | Default to 4173, honor a temporary port, log the bound URL and permit GET/HEAD only. [Server tests](../test/server.test.mjs) |
| Saving an edit removed the focused control from the DOM. The new Chrome assertion failed. | Restore the matching action or the active filter when a row disappears. Chrome passed after the fix. [Browser test](../checks/smoke.browser.mjs) |
| Recovery instructions assumed every visitor ran a local server. | Make the local command conditional and keep the fallback visible if startup fails. [Page](../index.html) |
| The suggested all-or-nothing display policy would hide usable records. | Preserve the existing readable subset. Protect the entire original list from writes. Ambiguous duplicate IDs are excluded as a group. |

### Independent follow-up · 2026-12-19

A separate Codex review examined accessibility, storage and ranking without editing files. It confirmed the documented sort order and flagged the existing simultaneous-write limitation. It found two material accessibility defects. The primary session reproduced missing whitespace feedback and lost midnight focus in disposable Chrome. Native title patterns now expose validation in both forms. Day refresh restores the focused action or the selected filter. Both checks passed after fixes.

A separate color calculation found muted text against the empty state at 4.23:1, completed text at 3.84:1 and placeholders at 2.99:1. Darker text now reaches at least 5.61:1 on those backgrounds. Input and completion outlines were darkened and the completion target enlarged. This was a selected color check only.

### Mutation results

Node module-load hooks changed the comparator only in memory. The working source was never edited for these checks. The task suite at that point contained 25 tests, before the generated-ID regression was added.

| Temporary change | Observed result |
| --- | --- |
| Ignore the due-date comparison | 2 failed, 23 passed. The earlier future and older overdue cases each chose the wrong shorter task. |
| Return zero instead of comparing estimates | 1 failed, 24 passed. The shorter-estimate case kept the first, longer task. |

The [final suite](04-test-results.md) ran against the original comparator. Remaining trade-offs include the lack of an atomic multi-tab transaction, a manual repair interface, and full assistive-technology verification. No deliberate failure was pushed to a remote.

### Pre-publication review · 2026-12-19

- A stored date in year 0099 rendered as 1999. Rendering now uses the ISO date in UTC so the label retains the stored day. Local time still determines Today and Overdue. Both forms limit years to the supported four digits.
- Simulated midnight replaced the editor's original button. Escape left focus away from the current filter when the task disappeared. Cancel, close and Escape now restore the matching Edit button or the active filter.
- The no-fit prompt asked people to increase the window even at the maximum setting. It now identifies the next useful preset or suggests splitting a longer task. The ranking of eligible tasks is unchanged.
- The initial browser fixture still contained a five-minute task. A separate synthetic list now isolates each no-fit check. See the [verification record](04-test-results.md).
