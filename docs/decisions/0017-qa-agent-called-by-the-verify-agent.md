# 0017. QA agent, called by the verify agent

- Status: accepted
- Date: 2026-12-31
- Built: no. Planned, build item B3b ([#13](https://github.com/MikeSherman/qbasic-nibbles-port/issues/13)). It needs the `oracle` job (B3, [#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)) and the verify gate (B2).

## Context

A verdict from one agent can miss a bug a fresh game would show.

## Decision

A separate fresh agent run, not the author. The verify agent calls it after its own checks pass, when the PR touches `src/sim`, `src/render`, `src/ui`, input, sound, the oracle patch or fixtures, or when it sees another clear benefit (it writes why). It skips docs-only and CI-only PRs and says so under "Not checked". QA plays 2-3 new seeded games: fresh oracle frames from DOSBox-X, the same key scripts on the built branch in a browser, compared tick by tick. It writes `reviews/<pr>-qa.md` (line 1 `qa: pass` or `qa: fail`, `reviewed-sha`, raw output). A QA fail makes the verdict `fail`. A game that finds a bug becomes a saved fixture in the fix PR. QA runs its games in the CI `oracle` job (ADR 0018), so it does not need the owner's Mac; a local run on the Mac stays possible.

## Consequences

- Good: A fresh game can find a bug that the saved fixtures do not cover.
- Bad: QA costs more credits and minutes on game PRs, and it needs the `oracle` job. Planned, not live: see the status line.
