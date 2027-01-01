# 0015. Determinism rules

- Status: accepted
- Date: 2026-12-31

## Context

The sim must give the same result on every run, or the compare means nothing.

## Decision

Sim code has no `Date`, no `Math.random`, no wall-clock reads. A lint test enforces it (copy of [`lint-determinism.test.ts`](https://github.com/MikeSherman/qbasic-gorillas-port/blob/main/tools/lint-determinism.test.ts) from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port)).

## Consequences

- Good: Sim code gives the same result on every run, and a lint test proves the ban.
- Bad: Code that needs time or randomness has to take it as an input, which adds plumbing.
