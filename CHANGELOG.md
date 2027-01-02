# Changelog

All notable changes are listed here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/). Tags are bare (`0.1.0`, no `v`).

## [Unreleased]

### Added

- The first version: project rules, decision records 0001 to 0020, CI jobs `check`, `browser` (Chromium, Firefox, WebKit), `secrets-scan`, `publish-gate` and `fixture-guard`, CodeQL, Scorecard, a release workflow, Dependabot config, a blank 640x350 text screen, the DOSBox-X profile, and a test that fails if a Microsoft file is tracked.
- Rules say `Assisted-by: <tool>:<model-id>` (or `<tool>:auto`), never guessed, also last in the PR body. The PR template has an AI-use tick-box and trailer line. The gate script warns on a malformed `Assisted-by:` line.
- [docs/source-notes.md](docs/source-notes.md): facts about `NIBBLES.BAS` with line numbers and no copied text. The two planning facts tagged ASSUMED (the 50-row half-block grid, about 720 lines) are VERIFIED. No README or decision record needed a correction.
- Oracle access from CI ([ADR 0018](docs/decisions/0018-real-oracle-in-ci-from-s3.md)): a CloudFormation template for the private bucket, the GitHub OIDC provider and a read-only CI role, the workflow `oracle.yml` with the job `oracle` (builds a pinned DOSBox-X image, downloads the two files, checks their sha256, runs one probe program), a test that the workflow never uploads, caches or prints the files, and [docs/oracle-ci.md](docs/oracle-ci.md).
- The verify gate: [docs/verify-agent.md](docs/verify-agent.md), a `reviews/` folder with a README and an example, the CI job `verdict` (`verdict.yml`, `tools/verdict.mjs`), and `tools/verdict.test.ts` with cases V1 to V8 on temp git repos. `tools/verdict-fixtures.mjs` builds a bad and a clean PR for the dry runs. `verdict` is not a required check yet.
- The oracle can hold a tick still: `oracle/lib/tick-patch.mjs` (a patched copy that holds each tick for 8 video frames, and a copy that runs the speed calibration), `oracle/lib/stable-frames.mjs` and `oracle/run-spike.mjs`. Three runs on macOS and three in the oracle image gave equal pixel hashes for every held frame, and the two hosts gave the same hashes. So the pixel check uses real DOSBox-X frames, not the fallback drawn from the text dump ([oracle/README.md](oracle/README.md#can-dosbox-x-hold-a-tick-still)).
- The conf probe was rerun on the pinned Linux image: the calibration divided by zero in 20 of 40 runs at `fixed 30000` and in 0 of 27 finished runs at `fixed 10000`. DOSBox-X 2026.12.01 on macOS crashes at exit when `AUTOTYPE` is used, so the macOS runs take their keys from the patch.
- The oracle tool `oracle/run-oracle.mjs`: named scenarios (`oracle/lib/scenarios.mjs`), the text screen (B800) and the cursor written once per tick, a reader for the dump (`oracle/lib/text-dump.mjs`), a smoke run of the game with its own timing at `fixed 10000`, and a kill test with a program that never ends. Three runs on macOS and three in the oracle image gave equal cell and cursor hashes, and the two hosts agree ([oracle/README.md](oracle/README.md#the-oracle-tool-text-screen-and-cursor-per-tick)).

### Changed

- Rule: agents commit and push through the GitHub API, which signs the commit, and check `verification.verified` after each one. The owner no longer signs and pushes agent commits, and still signs release tags ([ADR 0013](docs/decisions/0013-signing.md)). [docs/agents/git-workflow.md](docs/agents/git-workflow.md#when-to-ask-the-owner) defines when an agent asks the owner.
- Docs: `verdict` and `oracle` are required checks in the `main` ruleset ([#17](https://github.com/MikeSherman/qbasic-nibbles-port/issues/17)) and agent merge has started. "Verify cycle (planned, not live)" is now "Verify cycle", and the docs say what is still not built: the QA agent (B3b) and the oracle fixtures (B3). A skipped `oracle` on a fork or Dependabot PR shows as passing, so the owner reviews those; how a Dependabot PR gets a `verdict` is not decided. A test, `tools/required-checks-docs.test.ts`, fails when a doc says otherwise.
- The rule for Microsoft's files now reads: never in git, an issue, a PR, a log, an artifact or a cache; uploaded only to the private oracle bucket ([ADR 0009](docs/decisions/0009-source-and-assets.md), [ADR 0018](docs/decisions/0018-real-oracle-in-ci-from-s3.md)).
- Docs: one start rule for agent merge, a "Verify cycle (planned, not live)" section, a true "What turns red" table, real Consequences in the decision records, a dated milestone list in `docs/how-it-was-built.md`, and links for every other repository named.
- The publish gate also rejects three more agent-tooling words (see `scripts/publish-gate-check.sh`).
- Rule: issues and PRs are assigned to whoever opens them. Dependabot PRs keep GitHub's default (no assignee).
