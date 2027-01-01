# 0001. Record architecture decisions

- Status: accepted
- Date: 2026-12-31

## Context

Readers of a public repo need to see why the code is shaped the way it is. A chat or a
memory does not travel with the repo.

## Decision

Each significant decision gets one short file in `docs/decisions/`, numbered in order
(`0002-title.md`). An accepted decision is not edited. A later ADR supersedes it and says so. One exception: before the first release (0.1.0) a record may be amended in place. The amendment says what changed and the date.

## Consequences

- A new reader can follow the reasoning in order.
- Each ADR costs a few minutes to write at the time of the decision.

## Template for the next ADR

Copy this file. Keep these headings: Status (proposed, accepted, superseded by NNNN), Date,
Context (the forces at play), Decision (what we do), Consequences (good and bad).
