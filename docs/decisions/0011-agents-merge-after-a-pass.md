# 0011. Agents merge after a pass

- Status: accepted
- Date: 2026-12-31
- Built: yes. The `verdict` job is build item B2 ([#5](https://github.com/MikeSherman/qbasic-nibbles-port/issues/5)). `verdict` is a required check in the `main` ruleset ([#17](https://github.com/MikeSherman/qbasic-nibbles-port/issues/17)), so agent merge has started.

## Context

Merging is routine once a check by a second agent has passed. Changes to the rules themselves need the owner.

## Decision

An agent may squash-merge when all required checks are green, including `verdict`, now that `verdict` is a required check in the `main` ruleset. For a PR that touches game code it also needs `qa: pass` (ADR 0017, not built yet). A PR that touches CI, the ruleset, `docs/verify-agent.md` or `docs/qa-agent.md` (both planned), ADR 0010, 0011, 0017 or 0018, or the licence is not agent-mergeable: it waits for the owner. Releases and tags stay the owner's.

## Consequences

- Good: Routine merges need no wait for the owner now that the verdict gate is a required check.
- Bad: An agent can merge a wrong change if the verdict is weak. The owner-only path list is a written rule that nothing enforces yet: the ruleset needs no code-owner review.
