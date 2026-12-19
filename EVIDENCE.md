Written on 2026-12-19

# Daymark · local Codex evidence index

## Retrospective

Daymark suggests one unfinished task for a short gap. The owner specified a local-first project, later requested **I have time**, reported a launch failure and supplied a scoped manual check. This index groups the work under the eight stage names supplied during the improvement round. It does not establish eight separate sessions or a month of activity.

The earliest matching local session located so far is dated 2026-12-19. An owner-authored solo declaration and confirmed challenge start date are **not recorded** here. The owner should supply their own statement before submission. There were no local commits at inspection. No history, tag or external URL is inferred.

## Stage index

The [record inventory](evidence/records-inventory.md) uses aliases R1 and R2 for the two sessions dated 2026-12-19. T numbers refer to documented turns within R1. The linked documents are retrospective where they describe earlier work.

| Stage | Evidence and limits | Record | Commit |
| --- | --- | --- | --- |
| [Understand](docs/01-understand.md) | Owner brief, time-window problem and constraints. No measured benefit study. | R1 T1 | Unlinked |
| [Plan](docs/02-plan.md) | Reconstructed scope and priorities for the remaining round. No original standalone plan was located. | R1 T6 | Unlinked |
| [Build](docs/03-build.md) | [Task logic](task-store.js), [browser behavior](app.js), [page](index.html) and [styles](styles.css). | R1 T1, T2, T6 | Unlinked |
| [Test](docs/04-test-results.md) | [Node suite](test/), [isolated Chrome](checks/smoke.browser.mjs) and [owner QA](README.md#manual-verification-in-the-direct-file-preview). Scope differs for each. | R1 T1, T2, T3, T4, T6, T8 | Unlinked |
| [Review](docs/05-review-log.md) | Read-only audit, synthetic reproductions, comparator mutations and focused follow-up fixes. | R1 T5, T6, T7, T8 and R2 | Unlinked |
| [Document](docs/06-document.md) | [Run instructions](README.md), [project rules](AGENTS.md), decisions and corrected test scope. | R1 T3, T4, T6 | Unlinked |
| [Ship](docs/07-ship.md) | [Temporary runnable copy](checks/verify-copy.mjs) verified locally. Public repository, live URL and release availability are unknown. | R1 T6 | Unlinked |
| [Automate](docs/08-automate.md) | Local commands exercised. [CI configuration](.github/workflows/test.yml) prepared and parsed locally. Hosted results are unverified. | R1 T6 | Unlinked |

## Capability and model evidence

The [record inventory](evidence/records-inventory.md) links local file editing, test execution, launch diagnosis, review and documentation to the turns that show them. The recorded model changed from `gpt-5.6-terra` to `gpt-6.3-astra`. Earlier turns record `xhigh`. The guide cross-check, follow-up testing and separate R2 review record `low`. Model and effort selection rationale was not recorded. A change in the recorded model alone does not establish a deliberate routing decision.

The highest-value debugging evidence is the file submission regression, the later malformed-list and rollover reproductions, and the failed focus assertion followed by a passing isolated Chrome check. Raw session records remain private. Other conversations and externally hosted evidence are unknown.

## Open checks

Confirm owner declarations and authorized history, a fresh-session instructions check, manual accessibility and platform coverage, CI runs and a public repository plus a verified live URL or runnable release. [Shipping steps](docs/07-ship.md) require owner decisions. Nothing in this index grants permission to publish or submit.
