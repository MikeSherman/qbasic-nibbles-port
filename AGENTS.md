# AGENTS.md

Instructions for AI coding agents working in this repository. Humans: see `CONTRIBUTING.md` if the repo has one.

This file holds the default way to work here. A repo may override any default: if a line in this
repo's own docs says otherwise, the repo wins. Add repo-only rules in a section below, or in a
new file under `docs/agents/`.

"The owner" means the person who owns this repository.

## About this repo

A web port of QBasic `NIBBLES.BAS` (Microsoft, 1990) in TypeScript. The port must match real QBasic 1.1 running in
DOSBox-X: the logic cell by cell (character and attribute byte), the look at 0 px on about 12 named frames
([ADR 0003](docs/decisions/0003-compare-text-cells-check-pixels-on-about-12-fram.md)). A bug is any difference from the
oracle on a fixture or a scripted game, or a claim in the README that no check backs.

## Setup and per-stack checks

Agents run these before every PR. Node is the version in `.nvmrc`.

| step | command |
|---|---|
| install (reproducible) | `npm ci` |
| tests | `npm test` (vitest); `npm run build && npm run test:browser` (Playwright, three engines) |
| static checks | `npm run typecheck`, `npm run lint` |
| build | `npm run build` |
| the one command CI also runs | `npm run check`, then `scripts/publish-gate-check.sh` |

## Defaults

- Every PR has an issue. Work on a branch. Squash merge. Never push to the default branch.
- Test first. Prove the change on a real input before you call it done.
- Every commit is signed. Never commit unsigned.
- CI is the merge gate. Merge only on green.
- Check the README and the change log in every PR. Update them or say "unchanged".
- Run `scripts/publish-gate-check.sh` before every push. CI runs it too. The pre-push hook runs it after `scripts/install-hooks.sh`.
- Ask the owner before you merge, until the verify gate (build item B2) is live. After that, see "Repo-only rules". Only the owner cuts a release or changes the licence or repository settings.

## More instructions, by topic

Read the file for the area you touch before you change it.

- [Git workflow](docs/agents/git-workflow.md): issue, branch, commit, signing, push, merge.
- [Testing](docs/agents/testing.md): test first, proof on a real input.
- [Parity gates](docs/agents/parity-gates.md): fixtures and hashes that must not be bent.
- [TypeScript conventions](docs/agents/typescript-conventions.md): determinism rules, pins.
- [CI](docs/agents/ci.md): what the merge gate is.
- [Docs and change log](docs/agents/docs-and-changelog.md): what every PR checks.
- [Dependabot run and release skill](.kiro/skills/dependabot-release/SKILL.md): review the Dependabot PRs, merge them in order, prepare a release.
- [How it was built](docs/how-it-was-built.md): who decided, what agents did, what is not verified.
- [Decisions](docs/decisions/README.md): one record per real choice.

## What turns red

Each rule below names the check that enforces it. "Nothing" means no check exists. Keep this table true.

| Rule | What turns red |
|---|---|
| No secrets in files or history | `Secrets scan` workflow |
| No private paths, no chat or task labels, no backdated commits | `Publish gate` workflow, pre-push hook |
| Tests and static checks pass | `check` (`ci.yml`) |
| The built page runs on Chromium, Firefox and WebKit | `browser` (`ci.yml`) |
| No fixture or gate test changed to make a gate pass | `Fixture guard` workflow (needs the label `fixture-change`) |
| No copy of `NIBBLES.BAS` or `QBASIC.EXE` in git | `tools/microsoft-files.test.ts` (in `check`), `.gitignore` |
| Sim and render code is deterministic | ESLint bans, proven by `tools/lint-determinism.test.ts` (in `check`) |
| Playwright image tag equals `@playwright/test` | `e2e/check-image-pin.mjs` (first step of `browser`) |
| Every commit is signed | Nothing (the owner checks; GitHub shows Verified) |
| Test first | Nothing (the PR says the new test failed before the fix) |
| Agent-shaped commits carry `Assisted-by: <tool>:<model-id>` (or `<tool>:auto`) | A warning from `scripts/publish-gate-check.sh` for a malformed line (`git log --grep Assisted-by`) |
| README and change log checked | Nothing (PR template tick-box) |

## Repo-only rules

- The Microsoft files `NIBBLES.BAS` and `QBASIC.EXE` sit untracked in the repo root. Never stage, commit, copy, upload,
  cache or print them, and never paste their content into a file, an issue, a PR or a log
  ([ADR 0009](docs/decisions/0009-source-and-assets.md)). Stage only named paths: no `git add -A`, no `git add .`.
  What turns red: `tools/microsoft-files.test.ts`.
- Agent merge ([ADR 0011](docs/decisions/0011-agents-merge-after-a-pass.md)), once the `verdict` job exists: an agent may
  squash-merge a PR when every required check is green and the verify-agent file `reviews/<pr>.md` says `verdict: pass`
  for the PR head. A PR that touches CI, the ruleset, `docs/verify-agent.md`, ADR 0010 or 0011, or the licence waits for
  the owner. Releases, signed tags and the first publish stay the owner's. Until then, ask the owner before you merge.
- Never update a fixture or hash to make a gate pass ([parity gates](docs/agents/parity-gates.md)).
- The oracle layer needs files only the owner has. If you cannot run it, say so in the PR. Do not fake a fixture.
