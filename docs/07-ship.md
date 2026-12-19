Written on 2026-12-19

# Ship

## Retrospective

The working folder had no commits, tags or configured remote during the initial audit. Commits and tags require separate owner authorization. No Git history was manufactured. Public repository, live URL and downloadable release availability elsewhere are **unknown**.

The local [clean-copy check](../checks/verify-copy.mjs) copied the four web assets, package manifest, static server and test inputs to a new temporary folder. The Node suite passed under three time zones, including the CLI check with PORT=0. The Chrome smoke check passed in its own disposable profile. The copy was removed afterward. That check covered only the selected inputs.

## First local snapshot and clone · 2026-12-19

[R1 T16](../evidence/records-inventory.md) created root commit `76cbc3bb540f265533c8f39fe581e679a66bb03e` at 09:39:30 UTC. The approved repository-only noreply identity was verified for author and committer. The snapshot contains 30 files, including AGENTS.md, the evidence index, decisions, tests and workflow. No tag or public release was created.

R1 T17 used `git clone --local --no-hardlinks --no-tags` from the project into a new temporary directory with Git restricted to file transport. HEAD matched the full ID above. All 30 tracked files were present, `git fsck --full` passed and status was clean before and after [isolated tests](04-test-results.md). The clone was removed. This establishes a runnable local checkout only. The later evidence edits are outside that commit.

## Local run notes

Use Node 26.10.0, the version verified locally. From the supplied folder run `node server.js`, leave it running and open http://127.0.0.1:4173/. Stop with Ctrl+C. No build or install is required. Keep the same address and profile for the same list. File, hosted and different-port lists are separate. Read the [storage warning guidance](../README.md#data-and-limitations) before reloading.

## Before the first commit

On 2026-12-19 the privacy review replaced session IDs and exact times with aliases in the [inventory](../evidence/records-inventory.md) and linked notes. The [ignore rules](../.gitignore) cover common local files and private exports. They do not redact file contents or Git metadata.

The initial identity check found machine-derived addresses. T14 and T15 enabled local identity protection and verified the owner-supplied noreply configuration. Future commits still require separate approval.

## Publication boundary

The working directory contains ignored private material. Never upload or zip the whole directory. For static hosting, include only index.html, styles.css, task-store.js and app.js. Choose an origin that does not share storage with other projects. For an authorized source release, review the exact committed tree and verify the extracted archive in a clean directory. Keep the private evidence pack separate from both.

## Future owner decisions

- Confirm whether a repository or release already exists. Verify a supplied public URL before recording its status. Agree on a license, version and what may be shared.
- Review the evidence update and private details before sharing. Verify a fresh public clone if publication is later authorized.
- For a release, agree on the version, prepare release notes, obtain permission to tag and distribute, and verify a downloaded archive in a fresh folder using only its instructions. A version string alone does not establish a release.
- If hosting is chosen and approved, check the public page independently in a disposable profile. Record the date, URL, version and exact results.
- Before any owner submission, open and confirm the public repository, evidence index and either the live URL or runnable release link. Submission remains an owner action.
