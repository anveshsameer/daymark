Written on 2026-12-19

# Daymark · local Codex evidence index

## Retrospective

Daymark suggests one unfinished task for a short gap. The owner specified a local-first project, later requested **I have time**, reported a launch failure and supplied a scoped manual check. This index groups the work under the eight stage names supplied during the improvement round. It does not establish eight separate sessions or a month of activity.

The earliest matching local session located so far is dated 2026-12-19. An owner-authored solo declaration and confirmed challenge start date are **not recorded** here. The owner should supply their own statement before submission. The first local commit `76cbc3bb540f265533c8f39fe581e679a66bb03e` was created in R1 T16 on 2026-12-19. It captures earlier work together. The table identifies files in that snapshot. Earlier turns have no separate commit attribution. The clean clone check and this update occurred later in T17.

## Stage index

The [record inventory](evidence/records-inventory.md) uses aliases R1 and R2 for the two sessions dated 2026-12-19. T numbers refer to documented turns within R1. The linked documents are retrospective where they describe earlier work.

| Stage | Evidence and limits | Record | Baseline |
| --- | --- | --- | --- |
| [Understand](docs/01-understand.md) | Owner brief, time-window problem and constraints. No measured benefit study. | R1 T1 | `76cbc3b` |
| [Plan](docs/02-plan.md) | Reconstructed scope and priorities for the remaining round. No original standalone plan was located. | R1 T6 | `76cbc3b` |
| [Build](docs/03-build.md) | [Task logic](task-store.js), [browser behavior](app.js), [page](index.html) and [styles](styles.css). | R1 T1, T2, T6 | `76cbc3b` |
| [Test](docs/04-test-results.md) | [Node suite](test/), [isolated Chrome](checks/smoke.browser.mjs) and [owner QA](README.md#manual-verification-in-the-direct-file-preview). Scope differs for each. | R1 T1, T2, T3, T4, T6, T8 | `76cbc3b` |
| [Review](docs/05-review-log.md) | Read-only audit, synthetic reproductions, comparator mutations and focused follow-up fixes. | R1 T5–T11 and R2 | `76cbc3b` |
| [Document](docs/06-document.md) | [Run instructions](README.md), [project rules](AGENTS.md), decisions and corrected test scope. | R1 T3, T4, T6, T11 | `76cbc3b` |
| [Ship](docs/07-ship.md) | Verified [temporary copy](checks/verify-copy.mjs), first commit and clean local clone. Public repository, live URL and release availability are unknown. | R1 T6, T16, T17 | `76cbc3b` |
| [Automate](docs/08-automate.md) | Local commands exercised. [CI configuration](.github/workflows/test.yml) prepared and parsed locally. Hosted results are unverified. | R1 T6 | `76cbc3b` |

## Capability and model evidence

The [record inventory](evidence/records-inventory.md) links local file editing, test execution, launch diagnosis, review and documentation to the turns that show them. The recorded model changed from `gpt-5.6-terra` to `gpt-6.3-astra`. Earlier turns record `xhigh`. The guide cross-check, follow-up testing and separate R2 review record `low`. T9 also records `low` and T10–T21 record `medium`. Model and effort selection rationale was not recorded. A change in the recorded model alone does not establish a deliberate routing decision.

The highest-value debugging evidence is the file submission regression, the later malformed-list and rollover reproductions, and the failed focus assertion followed by a passing isolated Chrome check. Raw session records remain private. Other conversations and externally hosted evidence are unknown.

## Local review after the baseline · 2026-12-19

The [review log](docs/05-review-log.md) documents calendar labels, editor focus after rollover and clearer no-fit guidance. The [updated tests](docs/04-test-results.md) passed in an isolated working-tree copy. No additional commit, hosted run or release is claimed. The separate private PDF predates this review.

## Open checks

Confirm owner declarations, the form’s evidence requirements, a fresh-session instructions check, manual accessibility and platform coverage, CI runs and a public repository plus a verified live URL or runnable release. [Shipping steps](docs/07-ship.md) require owner decisions. Nothing in this index grants permission to publish or submit.
