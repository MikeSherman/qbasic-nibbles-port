# Docs and change log

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

Every PR checks the repo's README and the repo's change log. Each one is either updated in the same PR, or the PR says it is unchanged.

Outside contributors need not update these files. A maintainer folds the change in before or at merge.

## Check

- The README: commands, counts, links, screenshots, and any claim the change makes untrue.
- The change log (`CHANGELOG.md`, release notes, or the file the repo uses): add an entry under Unreleased for a change a user can see.
- Any other doc the change touches: architecture notes, API docs, config docs.

## In the PR

Write one line per file: "README: updated" or "README: unchanged". The same for the change log.

## Proof files

A public repo should show these. Add a missing one as its own issue and PR. Do not invent content.

- Architecture: `ARCHITECTURE.md`, or decision records in `docs/decisions/`. Say how the code is laid out and why.
- Security: `SECURITY.md`. How to report a vulnerability privately, what is in scope, which versions get fixes.
- Change log: `CHANGELOG.md`.
- Licence: `LICENSE`.

## Notes

- The repo decides which files count. It may have no change log. It need not have a build log.
- Other branches edit these files too. Bring your branch up to date just before the merge and check again.
- Docs state what is true now. Do not copy project state (open issues, status) into them.

## Links to other repositories

- Name another repository as a Markdown link, for example [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), in every doc, issue, PR and commit body. Link the file or PR when the text names one. Code and commands stay as code.

## Links to docs and ADRs

- Name a doc file or an ADR as a Markdown link, in every doc, issue and PR body, for example [git workflow](git-workflow.md) or [ADR 0010](../decisions/0010-verify-agent-gate.md). In an issue or PR body use the full GitHub URL, because a relative path does not work there. Code and commands stay as code.
