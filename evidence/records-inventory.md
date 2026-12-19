Written on 2026-12-19

# Records located so far

## Retrospective

Two local sessions matched the project working directory. The session metadata identifies Codex Desktop. R1 and R2 are project aliases. T1 through T21 label the documented R1 turns in order. The PDF captured T21 in progress. Dates are UTC. Session identifiers and precise times are omitted. Model and effort fields come from the original records. Stage associations are retrospective. No raw logs, prompts or local paths are included.

| Ref | Recorded date (UTC) | Surface | Stages | Model | Effort | Observed capabilities | Artefact | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 2026-12-19 | Codex Desktop | See turn breakdown | Varies by turn | Varies by turn | Local editing, terminal checks, tests, debugging, documentation and review | [Index](../EVIDENCE.md) | T16 created `76cbc3b` |
| R2 | 2026-12-19 | Codex Desktop | Review | gpt-6.3-astra | low | Separate read-only review | [Findings](../docs/05-review-log.md) | No separate commit |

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
| T9 | gpt-6.3-astra | low | Final read-only audit → identified Git identity and sharing risks. |
| T10 | gpt-6.3-astra | medium | Challenge screenshot supplied → compared deliverables with the rubric. |
| T11 | gpt-6.3-astra | medium | Prepare privacy safeguards → added ignore rules, replaced session IDs and checked local results. |
| T12 | gpt-6.3-astra | medium | Explain repository-only identity setup → outlined configuration and verification. |
| T13 | gpt-6.3-astra | medium | Explain noreply → discussed public commit metadata. |
| T14 | gpt-6.3-astra | medium | Prepare private identity → enabled repository-only protection against identity guessing. |
| T15 | gpt-6.3-astra | medium | Apply supplied identity → verified repository-local author and committer settings. |
| T16 | gpt-6.3-astra | medium | Authorize first commit → reviewed and committed the 30-file baseline, then verified identity and tree. |
| T17 | gpt-6.3-astra | medium | Local clone verification passed and an initial evidence draft was prepared. |
| T18 | gpt-6.3-astra | medium | Reconciled message evidence and separate token accounting sources. |
| T19 | gpt-6.3-astra | medium | Attempted to inspect the live form. Access was unavailable. |
| T20 | gpt-6.3-astra | medium | Reviewed the supplied form screenshot. Supported extensions remain unknown. |
| T21 | gpt-6.3-astra | medium | Prepared the separate private PDF draft. Its snapshot excludes the final response to that request. |

## Evidence method · 2026-12-19

Only the two previously identified Daymark records were used. Turn context supplies model and effort. User messages and final answers support the summaries. The separate R2 review is linked to T8 by the review task and timing. The first commit is directly supported by T16 and Git. Earlier work is represented in the snapshot without per-turn commits. T17 is later work outside that snapshot.

The private draft lists UTC timestamps, response aliases and differences in cumulative token counters. At the end of T16 the recorded R1 total was 23,296,105 tokens including cached input. R2 recorded 88,212 separately. Do not add these counters or treat them as billing, unique content or exact stage usage. T10 repeated the preceding counter before advancing. Through T20 the event counter was 26,533,300 and the direct usage counter was 26,780,437. The 247,137 difference originates in T10. The cause is unverified.

Model and effort selection rationale was not recorded. R2 was a local review subagent. Cloud execution, worktrees and dedicated Plan mode are unverified. Response identifiers are private. Public chat links and the form's accepted evidence format are unverified.
