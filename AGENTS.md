# Daymark project instructions

Daymark helps a person choose one task that fits a short break. Keep it local, usable offline, and free of runtime and development dependencies.

## Boundaries

- Keep the classic scripts in order, with task-store.js before app.js. Both direct file opening and loopback HTTP must work without a build step.
- Keep the page policy `form-action 'none'; connect-src 'none'`. Use textContent for task text. No analytics, external assets, accounts or task uploads.
- Keep DOM work in app.js and testable task logic in task-store.js, shared with Node through CommonJS. Only serve the four app files on 127.0.0.1.
- Preserve `daily-task-planner.tasks.v1`. Support old tasks without estimates or creation timestamps. Never save over data that failed to load in full. Date refreshes must not write tasks.
- Use synthetic data in memory or an isolated temporary browser profile. Never connect tests to an existing browser, its profile, a live planner tab or the normal server port.

## Commands from the project root

- `node server.js` runs the local planner at http://127.0.0.1:4173/. Keep it running for manual use.
- `npm test` runs the default Node suite, including loopback checks on a temporary port.
- `npm run test:browser` runs the separate Chrome smoke test. Set CHROME_PATH if needed. REQUIRE_BROWSER=1 makes a missing browser fail. Never install a browser as part of a test.
- `npm run verify:copy` copies the app and its tests into a temporary directory, runs the Node suite in three time zones and requires the isolated Chrome check.

## Working agreement

Reproduce defects with failing tests before changing behavior. Run the suite, check the relevant user flow in isolation when possible and report skipped or blocked checks. Update README.md, the relevant lifecycle document and the evidence index. Date records honestly, label retrospectives, and use “not recorded” for missing model or effort information. Keep raw logs and identifying data out.

Inspect Git status and review intended files before any staging. Commits, tags, remote changes, publication, pushes, PRs, deployment and submission each require explicit owner approval. Never reconstruct historical commits.
