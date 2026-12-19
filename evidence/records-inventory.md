Written on 2026-12-19

# Records located so far

## Retrospective

Two local sessions matched the project working directory. The session metadata identifies Codex Desktop. R1 and R2 are project aliases. T1 through T8 label the documented R1 turns in order. Dates are UTC. Session identifiers and precise times are omitted. Model and effort fields come from the original records. Stage associations are retrospective. No raw logs, prompts or local paths are included.

| Ref | Recorded date (UTC) | Surface | Stages | Model | Effort | Observed capabilities | Artefact | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 2026-12-19 | Codex Desktop | See turn breakdown | Varies by turn | Varies by turn | Local editing, terminal checks, tests, debugging, documentation and review | [Index](../EVIDENCE.md) | Unlinked |
| R2 | 2026-12-19 | Codex Desktop | Review | gpt-6.3-astra | low | Separate read-only review | [Findings](../docs/05-review-log.md) | Unlinked |

| R1 turn | Recorded model | Recorded effort | Work and evidence |
| --- | --- | --- | --- |
| T1 | gpt-5.6-terra | xhigh | Understand, Build, Test. Initial planner and the subsequent time-window request in the same turn. [Task logic](../task-store.js) |
| T2 | gpt-6.3-astra | xhigh | Build, Test. Investigated file launch, changed loading and verified local responses. [Launch tests](../test/launch.test.mjs) |
| T3 | gpt-6.3-astra | xhigh | Document. Recorded owner-reported direct-file checks in the [README](../README.md). |
| T4 | gpt-6.3-astra | xhigh | Document. Corrected the estimate and available window in the same record. |
| T5 | gpt-6.3-astra | xhigh | Review. Read-only audit, Git inspection, 20 tests and a synthetic malformed-list reproduction. [Review](../docs/05-review-log.md) |
| T6 | gpt-6.3-astra | xhigh | Plan, Build, Test, Review, Document, Ship and Automate work in this local improvement turn. [Results and limits](../docs/04-test-results.md) |
| T7 | gpt-6.3-astra | low | Review. Cross-check of guide and verification scope. |
| T8 | gpt-6.3-astra | low | Test, Review, Build and Document. Independent review requested, Chrome checks expanded and fixes verified. |

Model-selection rationale and effort-selection rationale at the time of each turn: not recorded. The effort field does not establish why it was chosen. R2 was a local review subagent. Cloud runs and worktrees are not established. Additional sessions or external records are unknown. No link to a commit has been established.
