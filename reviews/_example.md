verdict: pass
pr: 0
reviewed-sha: 0000000000000000000000000000000000000000
base-sha: 1111111111111111111111111111111111111111
reviewer: example-runner 1.0
reviewer-model: example-model-id
author-model: Kiro:auto
date: 2027-01-02T14:20:00Z
checks-run: check, build, publish-gate

This file shows the format with made-up values. It is not the review of any PR, and `verdict` never reads it.
Raw output redacts home paths: write `$HOME` or `<repo>` where the command printed a private path.

## Commands and raw output
$ npm ci && npm run check
added 200 packages
Test Files  5 passed (5)
exit: 0
$ npm run build
vite build ... built in 1.2s
exit: 0
$ scripts/publish-gate-check.sh -r origin/main..HEAD
publish-gate: clean
exit: 0

## Findings
- [note] README.md: unchanged is correct, the change adds no command.

## Not checked
- oracle steps: the `oracle` job does not exist yet.
- browser run: the diff touches docs only.
