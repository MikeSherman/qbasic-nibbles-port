# How it was built

## Who decided and reviewed

The owner decides, reviews every pull request, signs commits and tags, and cuts releases. The owner accepted each
decision record (0002 to 0020) and the defaults of the plan review on 2026-12-31 and 2027-01-01.

## What agents did

AI agent sessions in Kiro wrote the set-up: copied the repo template, wrote the decision records from the accepted
plan, copied tools from qbasic-gorillas-port, and wrote the CI and the tests. Commits shaped by an agent carry an
`Assisted-by:` trailer. The first commit says `Kiro:auto`, so the model is not named; later trailers name the model
selected. A trailer id is the model selected, not proof of the model that served each turn.

## Method

One issue per change, test first, squash-merged pull requests, CI as the gate. See [AGENTS.md](../AGENTS.md) and its
"What turns red" table. Decisions are in [docs/decisions/](decisions/README.md). The per-PR review record will be in
`reviews/` once the verify gate exists (ADR 0010, ADR 0016).

## What is not verified

- No game code exists yet, so no parity claim has been checked.
- CI has not run on GitHub at the time of the first commit. The checks ran locally only.
- The DOSBox-X profile `cycles=fixed 10000` has not been run against a tick-stable oracle yet.
- The README's prior-art table comes from reading each project's README, not its code.
- The action versions in the workflows are the latest releases on 2027-01-01 (read from GitHub), pinned by commit.
