Written on 2026-12-19

# Automate

## Retrospective

Local automation is available through [package scripts](../package.json). The default suite runs with Node's built-in test runner. An opt-in smoke test is outside the default test discovery directory. The clean-copy command repeats the suite under three time zones and requires a working browser. [Local results](04-test-results.md) record successful runs.

The browser harness creates a unique profile and communicates through the launched child's private pipe. It does not look for existing browser tabs or open a debugging port. The harness closes its temporary server and browser and removes the temporary profile. It never downloads Chrome.

## Configured workflow

[Daymark checks](../.github/workflows/test.yml) defines push and pull-request triggers with read-only repository contents permissions. It disables checkout credential persistence. No package install step is needed.

- The unit job pairs Node 22, 24 and 26 with UTC, America/New_York and Pacific/Auckland. This checks local-date logic across differing offsets and daylight-saving rules.
- The browser job uses Node 26 on Ubuntu and requires an installed Chrome. Absence fails the job. There is no browser download fallback.

The YAML was parsed locally and the matrix inspected. No hosted workflow, PR, deliberate remote failure or automated Codex review ran during this work. The selected action majors and hosted runner environment have not been checked online. After owner approval, verify runner availability and action versions, check both jobs on a real change and link the actual run here. Do not add credentials or claim success based on configuration alone.
