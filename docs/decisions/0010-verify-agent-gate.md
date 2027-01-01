# 0010. Verify agent gate

- Status: accepted
- Date: 2026-12-31

## Context

An agent that wrote a change should not be the only one to approve it.

## Decision

A fresh session that did not write the PR checks out the head sha, runs the tests and a real scripted game against the committed fixtures, reviews the diff against the ADRs, AGENTS.md and the publish gate, and writes `reviews/<pr>.md` (line 1 `verdict: pass` or `verdict: fail`, raw output, findings). CI job `verdict` fails if it is missing, not `pass`, or bound to an old sha. Reviewer is another model family where one is reachable.

## Consequences

See the decision text for the limits.
