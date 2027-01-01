# 0012. Shared tooling

- Status: accepted
- Date: 2026-12-31

## Context

The DOS tools are already written and checked in a sister project, [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port). A shared package is only worth it with a third user.

## Decision

Copy the tools of [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) with a provenance line. Extract a shared package only if a third port needs it.

## Consequences

- Good: Tools work today, with no shared package to version.
- Bad: Copies can drift from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), so each copy carries a provenance line.
