# 0013. Signing

- Status: accepted
- Date: 2026-12-31

## Context

Commit signing has to work for agent work without agents holding the owner's key.

## Decision

Agents work on feature branches; GitHub signs the squash merge; the owner signs release tags locally. Repo set to squash-only. Checked in [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port): 29 of 29 API squash merges show Verified (GitHub's key, one parent); to be re-checked on the first Nibbles merge (not done yet).

## Consequences

- Good: Agents never hold a signing key. GitHub signs each squash merge and the owner signs tags.
- Bad: Commits on a PR branch are not signed or checked. The claim that squash merges show Verified is from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) and still to be re-checked here on the first merge.
