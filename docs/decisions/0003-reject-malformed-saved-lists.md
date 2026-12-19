Written on 2026-12-19

# Reject unsafe writes and preserve readable tasks

## Retrospective

The original loader accepted any array. A single null element broke the Today filter. Rejecting the whole array for display would hide otherwise usable tasks, so Daymark separates what it can display from what it may overwrite.

- Missing storage or a valid empty array opens an ordinary empty list. An unreadable value, invalid JSON or a non-array opens a temporary empty view.
- A mixed array shows only usable records. Blank IDs or titles, impossible dates, unsupported priorities, invalid completion states and nonpositive or nonnumeric estimates are excluded. Every member of a repeated ID group is excluded because actions use the ID.
- Missing creation timestamps are permitted. A missing estimate becomes null in memory. Loading does not migrate or rewrite the stored string.
- Any partial or failed read disables persistence for that tab and shows a warning. New tasks can still be tried temporarily. Copy changes before reload. There is no repair or deletion step.
- The save path checks for a changed or unreadable value before writing. A conflict leaves the saved value alone. This is a best-effort comparison, with no multi-tab lock.

Evidence comes from [record tests](../../test/task-store.test.mjs), [launch tests](../../test/launch.test.mjs) and the [synthetic Chrome check](../04-test-results.md).
