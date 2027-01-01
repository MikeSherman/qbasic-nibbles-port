# 0011. Agents merge after a pass

- Status: accepted
- Date: 2026-12-31

## Context

Merging is routine once a check by a second agent has passed. Changes to the rules themselves need the owner.

## Decision

An agent may squash-merge when all required checks are green, including `verdict`. A PR that touches CI, the ruleset, `docs/verify-agent.md`, ADR 0010 or 0011, or the licence is not agent-mergeable: it waits for the owner. Releases and tags stay the owner's.

## Consequences

See the decision text for the limits.
