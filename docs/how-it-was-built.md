# How it was built

## Who decided and reviewed

The owner decided and reviewed each pull request until the verify gate was live. `verdict` and `oracle` are now required
checks in the `main` ruleset ([#17](https://github.com/MikeSherman/qbasic-nibbles-port/issues/17)), so agent merge has started:
an agent may merge a PR that has `verdict: pass`, except on the owner-only paths, which the owner merges (see
[AGENTS.md](../AGENTS.md#repo-only-rules)). The owner signs tags and cuts releases.

The owner accepted each decision record (0002 to 0020) and the defaults of the plan review on 2026-12-31 and
2027-01-01. Rulings made on 2027-01-01 that shaped the records:

- The real oracle runs for each PR from this repository (not fork or Dependabot PRs), reading from a private S3 bucket, and the owner accepted the risk that a PR from this repo
  could copy the files out ([ADR 0018](decisions/0018-real-oracle-in-ci-from-s3.md)).
- The extensive CI stays.
- Option C for parity: cells are compared on every tick, the cursor position is compared and its blink is not, and
  pixels are checked on about 12 frames ([ADR 0003](decisions/0003-compare-text-cells-check-pixels-on-about-12-fram.md)).
- The headless interface has no agent player ([ADR 0020](decisions/0020-headless-observation-interface.md)).
- Done means release 0.1.0 with every claim in the README met.
- The owner-only path list stays a written rule. Nothing enforces it yet.

## What agents did

AI agent runs in Kiro wrote the set-up: copied the repo template, wrote the decision records from the accepted
plan, copied tools from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), and wrote the CI
and the tests. Commits shaped by an agent carry an `Assisted-by:` trailer. The first commit says `Kiro:auto`, so the
model is not named. A trailer id is the model selected, not proof of the model that served each turn.

How the set-up commit (build item B0) was checked: one agent wrote it. A second agent checked it from a clean clone and
first rejected the hand-over, because the test run had 1 failed test (`tools/microsoft-files.test.ts`) while the
hand-over said all passed. The hand-over was redone. The owner then signed and pushed the commit (this was before agents committed through the GitHub API). There is no `reviews/` file for it: that folder does not exist yet, and the
record of this check is this paragraph.

## Method

One issue per change, test first, squash-merged pull requests, CI as the gate. See [AGENTS.md](../AGENTS.md) and its
"What turns red" table. Decisions are in [docs/decisions/](decisions/README.md). The per-PR review record is in
`reviews/` (ADR 0010, ADR 0016). The chain is in
[Verify cycle](../AGENTS.md#verify-cycle).

The set-up commit predates the ruleset and was pushed straight to `main`, with no issue and no PR.

## Milestones

One line each, with the commit or PR.

- 2027-01-01: set-up commit [c0f35f9](https://github.com/MikeSherman/qbasic-nibbles-port/commit/c0f35f9), pushed by the owner.
- 2027-01-01: repository made public.
- 2027-01-02: agents commit and push through the GitHub API, which signs each commit, starting with [PR #41](https://github.com/MikeSherman/qbasic-nibbles-port/pull/41). The owner still signs tags.

## What is not verified

- No game code exists yet, so no parity claim has been checked.
- The oracle has no fixtures yet (B3): the `oracle` job runs one probe program. The QA agent is not built (B3b). `verdict` and `oracle` are required checks, but a skipped `oracle` (fork or Dependabot PR) shows as passing, so the owner reviews those. How a Dependabot PR gets a `verdict` is not decided.
- CI ran on the first commit: `check`, `browser`, `secrets-scan` and `publish-gate` passed on c0f35f9. `fixture-guard`
  has not run, because it runs on PRs only. The `Release` workflow has not run.
- The ruleset is set by hand in GitHub, so it is not in the repo and nothing checks it.
- CodeQL, Scorecard and Dependabot are set up but have not yet produced a finding to act on.
- The DOSBox-X profile `cycles=fixed 10000` has not been run against a tick-stable oracle yet.
- The README's prior-art table comes from reading each project's README, not its code.
- The action versions in the workflows are the latest releases on 2027-01-01 (read from GitHub), pinned by commit.
