# 0015. Determinism rules

- Status: accepted
- Date: 2026-12-31

## Context

The sim must give the same result on every run, or the compare means nothing.

## Decision

Sim code has no `Date`, no `Math.random`, no wall-clock reads. A lint test enforces it (copy of gorillas `lint-determinism.test.ts`).

## Consequences

See the decision text for the limits.
