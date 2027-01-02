# 0013. Signing

- Status: accepted
- Date: 2026-12-31

## Context

Commit signing has to work for agent work without agents holding the owner's key.

## Decision

Agents work on feature branches and commit through the GitHub API (GraphQL `createCommitOnBranch`), so GitHub signs each commit; GitHub signs the squash merge; the owner signs release tags locally. Repo set to squash-only. Checked in [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port): 29 of 29 API squash merges show Verified (GitHub's key, one parent). Re-checked here on 2027-01-02: squash merge `9ccf650` (PR #39) reads `verified: true`, reason `valid`, 1 parent (`gh api repos/MikeSherman/qbasic-nibbles-port/commits/9ccf650`).

Update 2027-01-02: the owner ruled that agents commit and push themselves instead of handing signed commands to the owner. The method is the API commit above. After each commit the agent reads `gh api repos/MikeSherman/qbasic-nibbles-port/commits/<sha>` and needs `.commit.verification.verified` to be `true`; if not, it stops and reports blocked. Checked: the API commits `0269c1f` and `eb28935` on the PR that made this change (PR #41) both read `verified: true`, reason `valid`. Not checked: a fork PR. Secret push protection: its [docs](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) list command-line pushes, UI commits and REST API requests and do not list GraphQL, so it is not assumed to cover an API commit; `secrets-scan` in CI runs either way.

## Consequences

- Good: Agents never hold a signing key and need no hand-over to the owner for a commit. GitHub signs each squash merge and the owner signs tags.
- Bad: The API commit path has no CI check: an agent that skips the `verified` read is not caught. No ruleset checks the signature of a commit on a PR branch, and the pre-push hook does not run for an API commit; CI `publish-gate` and `secrets-scan` run on the PR.
