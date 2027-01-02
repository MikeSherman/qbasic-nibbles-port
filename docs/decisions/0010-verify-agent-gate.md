# 0010. Verify agent gate

- Status: accepted
- Date: 2026-12-31
- Built: yes, build item B2 ([#5](https://github.com/MikeSherman/qbasic-nibbles-port/issues/5)): the `verdict` job, `docs/verify-agent.md` and `reviews/`. It is a required check in the `main` ruleset since 2027-01-02 ([#17](https://github.com/MikeSherman/qbasic-nibbles-port/issues/17)).

## Context

An agent that wrote a change should not be the only one to approve it.

## Decision

A fresh agent run that did not write the PR checks out the head sha, runs the tests and a real scripted game against the committed fixtures, reviews the diff against the ADRs, AGENTS.md and the publish gate, and writes `reviews/<pr>.md` (line 1 `verdict: pass` or `verdict: fail`, raw output, findings). CI job `verdict` fails if it is missing, not `pass`, or bound to an old sha. Reviewer is another model family where one is reachable.

The job compares the PR's own change, not the commit list. A later commit may touch only `reviews/`, or be a merge of `main` that leaves the PR's own diff unchanged since the reviewed sha. A merge that changes the PR's own diff fails. The job has tests for both cases (`tools/verdict.test.ts`).

## Consequences

- Good: An agent that did not write a change checks it before it merges, and the file `reviews/<pr>.md` records what was run.
- Bad: A second agent costs credits and minutes on each PR. A forged or stale verdict is the main risk, so the job binds the verdict to the head sha.
