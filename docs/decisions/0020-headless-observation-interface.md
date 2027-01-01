# 0020. Headless observation interface

- Status: accepted
- Date: 2027-01-01

## Context

A later project may want to play the game from code. It needs a stable way in that does not depend on a browser.

## Decision

The sim runs in Node with no DOM: `step(keys) -> cells` from (settings, key script, seed and start level), to be documented in the README (build item B4, [#7](https://github.com/MikeSherman/qbasic-nibbles-port/issues/7)). No agent player is built here; a later project reads this interface.

## Consequences

- Good: A later project can play the game from code with no browser.
- Bad: The interface is fixed early and must stay stable. No agent player is built here.
