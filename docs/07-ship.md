Written on 2026-12-19

# Ship

## Retrospective

The working folder had no commits, tags or configured remote when inspected. Commits and tags require separate owner authorization. No Git history was manufactured. Public repository, live URL and downloadable release availability elsewhere are **unknown**.

The local [clean-copy check](../checks/verify-copy.mjs) copied the four web assets, package manifest, static server and test inputs to a new temporary folder. The Node suite passed under three time zones, including the CLI check with PORT=0. The Chrome smoke check passed in its own disposable profile. The copy was removed afterward. This verifies runnable local inputs. It does not verify a Git clone, a downloaded archive or a public deployment.

## Local run notes

Use Node 26.10.0, the version verified locally. From the supplied folder run `node server.js`, leave it running and open http://127.0.0.1:4173/. Stop with Ctrl+C. No build or install is required. Keep the same address and profile for the same list. File, hosted and different-port lists are separate. Read the [storage warning guidance](../README.md#data-and-limitations) before reloading.

## Before the first commit

On 2026-12-19 the privacy review replaced session IDs and exact times with aliases in the [inventory](../evidence/records-inventory.md) and linked notes. The [ignore rules](../.gitignore) cover common local files and private exports. They do not redact file contents or Git metadata.

Check `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` privately. Both resolved to machine-derived addresses at review time. Confirm a name and email suitable for public history before committing. Keep the output private. Check `git status --short --untracked-files=all` and inspect each intended file before staging.

## Future owner decisions

- Confirm whether a repository or release already exists. Verify a supplied public URL before recording its status. Agree on a license, version and what may be shared.
- Only with approval, review intended paths and privacy, then begin truthful version control from the current state. Never backdate history. Check that a clean authorized clone includes the instructions, evidence, docs, tests and workflow.
- For a release, agree on the version, prepare release notes, obtain permission to tag and distribute, and verify a downloaded archive in a fresh folder using only its instructions. A version string alone does not establish a release.
- If hosting is chosen and approved, check the public page independently in a disposable profile. Record the date, URL, version and exact results.
- Before any owner submission, open and confirm the public repository, evidence index and either the live URL or runnable release link. Submission remains an owner action.
