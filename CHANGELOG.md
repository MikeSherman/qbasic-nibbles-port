# Changelog

All notable changes are listed here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/). Tags are bare (`0.1.0`, no `v`).

## [Unreleased]

### Added

- The first version: project rules, decision records 0001 to 0020, CI jobs `check`, `browser` (Chromium, Firefox, WebKit), `secrets-scan`, `publish-gate` and `fixture-guard`, CodeQL, Scorecard, a release workflow, Dependabot config, a blank 640x350 text screen, the DOSBox-X profile, and a test that fails if a Microsoft file is tracked.
- Rules say `Assisted-by: <tool>:<model-id>` (or `<tool>:auto`), never guessed, also last in the PR body. The PR template has an AI-use tick-box and trailer line. The gate script warns on a malformed `Assisted-by:` line.
- [docs/source-notes.md](docs/source-notes.md): facts about `NIBBLES.BAS` with line numbers and no copied text. The two planning facts tagged ASSUMED (the 50-row half-block grid, about 720 lines) are VERIFIED. No README or decision record needed a correction.
- The verify gate: [docs/verify-agent.md](docs/verify-agent.md), a `reviews/` folder with a README and an example, the CI job `verdict` (`verdict.yml`, `tools/verdict.mjs`), and `tools/verdict.test.ts` with cases V1 to V8 on temp git repos. `tools/verdict-fixtures.mjs` builds a bad and a clean PR for the dry runs. `verdict` is not a required check yet.

### Changed

- Docs: one start rule for agent merge, a "Verify cycle (planned, not live)" section, a true "What turns red" table, real Consequences in the decision records, a dated milestone list in `docs/how-it-was-built.md`, and links for every other repository named.
- The publish gate also rejects three more agent-tooling words (see `scripts/publish-gate-check.sh`).
- Rule: issues and PRs are assigned to whoever opens them. Dependabot PRs keep GitHub's default (no assignee).
