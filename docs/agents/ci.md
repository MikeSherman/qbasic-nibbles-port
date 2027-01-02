# CI

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

## CI is the merge gate

- The gate is the repo's tests and static checks. They run in CI on every PR.
- Run the same commands locally before you open the PR ([`AGENTS.md`](../../AGENTS.md#setup-and-per-stack-checks)). Run them again before the merge.
- Merge only when the required checks are green on a branch that is up to date.
- A red check is a bug in your change until you show otherwise. Fix the cause.

## What you must not do

- Do not skip, disable or loosen a check to get green.
- Do not edit CI config or tool config to fix a red build without the owner's OK.
- Do not merge past a red required check.

## Proof

- Say in the PR which checks ran and their result. Quote the check names.
- Read the status live before you report it. Do not report it from memory.

## Required checks

Required in the `main` ruleset: `check`, `browser`, `secrets-scan`, `publish-gate`, `fixture-guard`, and CodeQL code
scanning. Built, not required yet: `verdict` (build item B2) and `oracle` (B0b, probe only until B3). The owner adds each to the ruleset after it has passed
on a dry run. Until `verdict` is required, agents do not merge ([Verify cycle](../../AGENTS.md#verify-cycle-planned-not-live)).

The ruleset covers the default branch only. A PR into another branch (the lower branch of a stack) has no required check there. Its workflows still run, so keep `pull_request` without a `branches:` filter in every workflow, `verdict` and `oracle` included. The `oracle` role's trust policy matches the `pull_request` subject of this repository and names no base branch. No second ruleset for all branches is planned.

A fork PR gets no AWS access, so `oracle` is skipped for it. GitHub shows a skipped job as passing and does not block a merge on it, even when it
is required ([docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution)). The owner reviews a fork PR and reruns `oracle` from a branch of this repository before
merge ([ADR 0018](../decisions/0018-real-oracle-in-ci-from-s3.md)). QA needs `oracle` (ADR 0017).

| Job | Workflow | Runs |
|---|---|---|
| `check` | `ci.yml` | `npm ci`, `npm run check` (typecheck, lint, unit tests), `npm run build` |
| `browser` | `ci.yml` | Playwright in the pinned image on Chromium, Firefox and WebKit against the built page |
| `secrets-scan` | `secrets-scan.yml` | [TruffleHog](https://github.com/trufflesecurity/trufflehog) over the commits |
| `publish-gate` | `publish-gate.yml` | `scripts/publish-gate-check.sh` and its own test |
| `fixture-guard` | `fixture-guard.yml` | Fails a PR that changes a parity-gate file without the `fixture-change` label |
| `verdict` | `verdict.yml` | `tools/verdict.mjs`: `reviews/<pr>.md` says `verdict: pass` for the PR's own change ([verify agent](../verify-agent.md)). Red until the PR has its review file. Not required |
| `oracle` | `oracle.yml` | Builds the pinned DOSBox-X image, downloads the two Microsoft files from the private bucket, runs a probe in real QBasic. See [oracle-ci.md](../oracle-ci.md) |
| `CodeQL` | default setup in GitHub | Code scanning (required by the ruleset) |
| `Scorecard` | `scorecard.yml` | Supply-chain score. Not required |
| `Release` | `release.yml` | Checks a bare semver tag, attests, opens a draft release. Not required. It has not run yet |
| Dependabot | `.github/dependabot.yml` | Weekly update PRs for npm and GitHub Actions. They run the same checks, except `oracle`: Dependabot runs get no Actions secrets, so `oracle` is skipped and shows as passing, like a fork PR ([docs](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/automating-dependabot-with-github-actions)). The owner decides whether a bump needs an oracle run and, if so, pushes the same change on a branch of this repository |
