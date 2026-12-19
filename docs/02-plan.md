Written on 2026-12-19

# Plan

## Retrospective

This plan was written after the initial build and the first storage, clock and ranking checks. There was no separate plan document at project start. The owner supplied the eight stage names during the improvement round.

The existing ranking first excludes completed tasks, missing estimates and estimates longer than the window. Order the rest by overdue, today, future, then undated. Within a group use high to low priority, earliest date, shortest estimate, then original order. Keep those choices stable and vary one key at a time in tests.

## Remaining work at the time of writing

1. Check old records, invalid fields and duplicate IDs. Preserve original bytes and warn on partial reads. Check changes to stored data after the page opens.
2. Verify exact local dates across midnight, daylight saving and resume. Check all four views with a clock controlled inside Node. Exercise the overdue tie-break and run mutations outside the working source.
3. Test the static server on a separate port and guard the script, privacy and dependency constraints. Add opt-in Chrome coverage with a fresh profile, then CI configuration.
4. Review edge cases and the actual test results. Correct material issues, record remaining gaps, update the instructions and exercise a clean copy without Git history or personal data.

The highest risks are overwriting partially readable data, leaking into a real browser session and treating a local result as a public release. Stop before external actions or any commit or tag.
