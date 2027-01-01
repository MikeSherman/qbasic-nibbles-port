# 0013. Signing

- Status: accepted
- Date: 2026-12-31

## Context

Commit signing has to work for agent work without agents holding the owner's key.

## Decision

Agents work on feature branches; GitHub signs the squash merge; the owner signs release tags locally. Repo set to squash-only. Checked in qbasic-gorillas-port: 29 of 29 API squash merges show Verified (GitHub's key, one parent); re-checked on the first Nibbles merge.

## Consequences

See the decision text for the limits.
