# 0014. Stack

- Status: accepted
- Date: 2026-12-31

## Context

The sister project [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) uses this stack, so its tools copy over.

## Decision

TypeScript, Vite, Vitest, Playwright, Node LTS, same as [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) so tools copy over. Canvas for the text grid.

## Consequences

- Good: The same stack as [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), so its tools copy over.
- Bad: Canvas text is not a real text mode, so fidelity rests on the cell and pixel checks.
