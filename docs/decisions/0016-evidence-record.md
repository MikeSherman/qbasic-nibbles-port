# 0016. Evidence record

- Status: accepted
- Date: 2026-12-31

## Context

A reader should see who decided what and what is not verified.

## Decision

`docs/how-it-was-built.md` from the template: who decided, which models (Assisted-by trailers), what agents did, what is not verified. The `reviews/` folder is the per-PR evidence. No build log file.

## Consequences

- Good: A reader can see who decided what and what is not verified.
- Bad: The record is prose that can go stale. The per-PR review files do not exist until the verify gate does.
