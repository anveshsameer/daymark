Written on 2026-12-19

# Load the same scripts from a file and a local server

## Retrospective

After an owner-reported failed add from a file preview, a simulated browser that blocked module loading reproduced an uncancelled form submission. The page loads task-store.js and app.js as ordered classic scripts. The store also exports its functions to Node. No bundler or dependencies are needed.

The script order is significant. The page hides the form until initialization, offers recovery steps, and blocks form navigation and data connections. [Guards](../../test/project-guards.test.mjs) check these source constraints alongside the [isolated browser smoke test](../../checks/smoke.browser.mjs). Direct-file storage still varies by browser.
