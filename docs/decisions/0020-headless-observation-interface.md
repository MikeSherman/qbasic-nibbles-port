# 0020. Headless observation interface

- Status: accepted
- Date: 2027-01-01

## Context

A later project may want to play the game from code. It needs a stable way in that does not depend on a browser.

## Decision

The sim runs in Node with no DOM: `step(keys) -> cells` from (settings, key script, seed and start level), documented in the README. No agent player is built here; a later project reads this interface.

## Consequences

See the decision text for the limits.
