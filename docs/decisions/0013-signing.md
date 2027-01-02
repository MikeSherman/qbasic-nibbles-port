# 0013. Signing

- Status: accepted
- Date: 2026-12-31

## Context

Commit signing has to work for agent work without agents holding the owner's key.

## Decision

Agents work on feature branches and commit through the GitHub API (GraphQL `createCommitOnBranch`), so GitHub signs each commit; GitHub signs the squash merge; the owner signs release tags locally. Repo set to squash-only. Checked in [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port): 29 of 29 API squash merges show Verified (GitHub's key, one parent); to be re-checked on the first Nibbles merge (not done yet).

Update 2027-01-02: the owner ruled that agents commit and push themselves instead of handing signed commands to the owner. The method is the API commit above. After each commit the agent reads `gh api repos/MikeSherman/qbasic-nibbles-port/commits/<sha>` and needs `.commit.verification.verified` to be `true`; if not, it stops and reports blocked. Checked: every commit of the PR that made this change was read back this way (see the PR). Not checked: a fork PR.

## Consequences

- Good: Agents never hold a signing key and need no hand-over to the owner for a commit. GitHub signs each squash merge and the owner signs tags.
- Bad: The API commit path has no CI check: an agent that skips the `verified` read is not caught. Commits on a PR branch are not signed or checked. The claim that squash merges show Verified is from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) and still to be re-checked here on the first merge.
