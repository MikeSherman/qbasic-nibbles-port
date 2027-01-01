# 0007. UI matches the original

- Status: accepted
- Date: 2026-12-31

## Context

A port that adds buttons or labels no longer looks like the original.

## Decision

Nothing on screen that the original lacks. Allowed additions are keys that draw nothing (full screen, mute), as in [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port). Any extra (an AI player, touch controls) is a separate ruling. Checked by the pixel set of ADR 0003.

## Consequences

- Good: The page looks like the original, and the pixel set can prove it.
- Bad: No help text, labels or touch controls. Anything extra needs its own ruling.
