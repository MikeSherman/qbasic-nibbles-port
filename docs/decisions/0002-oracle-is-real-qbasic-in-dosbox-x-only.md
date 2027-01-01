# 0002. Oracle is real QBasic in DOSBox-X only

- Status: accepted
- Date: 2026-12-31

## Context

The port claims to match real QBasic. A claim needs a reference that is the real thing, run the same way every time.

## Decision

QBasic 1.1 in a pinned DOSBox-X version and a committed conf. No QB64. The DOSBox-X version is read from the web when pinned.

## Consequences

- Good: Every claim rests on the real game, so a reader can rerun the check.
- Bad: The oracle needs Microsoft's files and a DOSBox-X run, so it is slower than a self-made reference and cannot run on a clean clone.
