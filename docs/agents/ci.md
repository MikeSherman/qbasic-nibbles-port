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

Required (set by the owner in the ruleset): `check`, `browser`, `secrets-scan`, `publish-gate`. `Fixture guard` runs on
every PR and is required once it has run clean. The jobs `oracle` and `verdict` are added by later build items and become
required when they exist (a skipped `oracle` on a fork PR counts as not passed, [ADR 0018](../decisions/0018-real-oracle-in-ci-from-s3.md)).

| Job | Workflow | Runs |
|---|---|---|
| `check` | `ci.yml` | `npm ci`, `npm run check` (typecheck, lint, unit tests), `npm run build` |
| `browser` | `ci.yml` | Playwright in the pinned image on Chromium, Firefox and WebKit against the built page |
| `secrets-scan` | `secrets-scan.yml` | TruffleHog over the commits |
| `publish-gate` | `publish-gate.yml` | `scripts/publish-gate-check.sh` and its own test |
| `fixture-guard` | `fixture-guard.yml` | Fails a PR that changes a parity-gate file without the `fixture-change` label |
