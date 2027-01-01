# Changelog

All notable changes are listed here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/). Tags are bare (`0.1.0`, no `v`).

## [Unreleased]

### Added

- The first version: project rules, decision records 0001 to 0020, CI jobs `check`, `browser` (Chromium, Firefox, WebKit), `secrets-scan`, `publish-gate` and `Fixture guard`, a blank 640x350 text screen, the DOSBox-X profile, and a test that fails if a Microsoft file is tracked.
- Rules say `Assisted-by: <tool>:<model-id>` (or `<tool>:auto`), never guessed, also last in the PR body. The PR template has an AI-use tick-box and trailer line. The gate script warns on a malformed `Assisted-by:` line.
