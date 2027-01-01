# 0012. Shared tooling

- Status: accepted
- Date: 2026-12-31

## Context

The DOS tools are already written and checked in a sister project. A shared package is only worth it with a third user.

## Decision

Copy gorillas tools with a provenance line. Extract a shared package only if a third port needs it.

## Consequences

See the decision text for the limits.
