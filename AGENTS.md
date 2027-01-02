# AGENTS.md

Instructions for AI coding agents working in this repository. Humans: see `CONTRIBUTING.md`.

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
- Every commit is signed. Agents commit through the GitHub API (`gh api graphql`, `createCommitOnBranch`), so GitHub signs it, and check `.commit.verification.verified` is `true` ([git workflow](docs/agents/git-workflow.md#signed-commits-and-tags)). The agent asks the owner only when the way forward is unclear ([when to ask the owner](docs/agents/git-workflow.md#when-to-ask-the-owner)). Never commit unsigned.
- CI is the merge gate. Merge only on green.
- Check the README and the change log in every PR. Update them or say "unchanged".
- Run `scripts/publish-gate-check.sh` on the tree before each API commit and before each local `git push`. CI `publish-gate` runs it on the PR too. The pre-push hook (after `scripts/install-hooks.sh`) covers local `git push` only: an API commit is not a git push, so the hook never runs for it.
- Assign an issue or PR to the person who opens it, when you make it: `gh issue create --assignee @me`, `gh pr create --assignee @me`. An agent working for the owner runs as the owner, so `@me` is the owner. Dependabot PRs keep GitHub's default: no assignee, opened by `dependabot[bot]`, gated by CI like any other PR.
- Name another repository as a Markdown link, for example [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), and link the file or PR when the text names one. Code and commands stay as code.
- Name a doc file or an ADR as a Markdown link too, in every doc, issue and PR body. Use the full GitHub URL in issues and PR bodies.
- Agent merge has started: `verdict` is a required check in the `main` ruleset. An agent may squash-merge when the conditions under "Repo-only rules" hold, and never a PR on an owner-only path. See "Verify cycle" below. Only the owner cuts a release or changes the licence or repository settings.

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
| No secrets in files or history | `secrets-scan` (`secrets-scan.yml`), which runs on every PR whatever path the commit took. Push protection is on in GitHub; its [docs](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) list command-line pushes, commits in the GitHub UI and REST API requests, and do not list GraphQL `createCommitOnBranch`, so this repo does not rely on it for API commits |
| No private paths, no chat or task labels, no backdated commits | `publish-gate` (`publish-gate.yml`) on the PR; the pre-push hook for a local `git push` only, not for an API commit. Labels: a fixed list of words in `scripts/publish-gate-check.sh`, no others |
| Tests and static checks pass | `check` (`ci.yml`) |
| The built page runs on Chromium, Firefox and WebKit | `browser` (`ci.yml`) |
| No fixture or gate test changed to make a gate pass | `fixture-guard` (`fixture-guard.yml`; needs the label `fixture-change`) |
| No copy of `NIBBLES.BAS` or `QBASIC.EXE` in git | `tools/microsoft-files.test.ts` (in `check`), `.gitignore` |
| Sim and render code is deterministic | ESLint bans, proven by `tools/lint-determinism.test.ts` (in `check`). No code in `src/sim` or `src/render` yet |
| Playwright image tag equals `@playwright/test` | `e2e/check-image-pin.mjs` (first step of `browser`) |
| Commits on `main` and tags are signed | The `main` and `release tags` rulesets reject unsigned ones. Commits on a PR branch are not checked by a ruleset. Agents make them through the GitHub API, which signs them, and read `verification.verified` after each one. Nothing turns red if an agent skips that check. GitHub also signs the squash merge: read as Verified on `9ccf650` ([ADR 0013](docs/decisions/0013-signing.md)) |
| Code scanning finds no new alert | CodeQL, in the `main` ruleset |
| PR only, squash only, linear history, branch up to date | The `main` ruleset |
| The `verdict` job | `verdict` (`verdict.yml`): fails when `reviews/<pr>.md` is missing, is not `verdict: pass`, has no command run with an exit line, names a sha that is not an ancestor of the head, or the PR's own change differs from the reviewed one ([docs/verify-agent.md](docs/verify-agent.md), proven by `tools/verdict.test.ts` in `check`). Built in B2 ([#5](https://github.com/MikeSherman/qbasic-nibbles-port/issues/5)). Required in the `main` ruleset ([#17](https://github.com/MikeSherman/qbasic-nibbles-port/issues/17)): red on a PR until its review file is added |
| The `oracle` job | `oracle` (`oracle.yml`): fails when the repository secret `ORACLE_ROLE_ARN` is empty on a same-repo PR, the role cannot be assumed, a downloaded Microsoft file does not match `oracle/files.sha256`, or the probe marker is missing; skipped on a fork PR. `tools/oracle-workflow.test.ts` (in `check`) fails when the workflow uploads, caches or prints the files. Fixtures come with B3 ([#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)); until then it runs one probe only. Required in the `main` ruleset, but a skipped run (a fork or Dependabot PR) shows as passing, so the owner reviews those ([docs/oracle-ci.md](docs/oracle-ci.md)) |
| A stack is merged lower PR first, and never into a lower branch | Nothing. A written rule ([stacked PRs](docs/agents/git-workflow.md#stacked-prs)). The `main` ruleset covers `main` only, and a second ruleset for all branches is not planned |
| Owner-only paths (below) are not merged by an agent | Nothing. A written rule. The ruleset has no code-owner review. Revisit when the first agent merge touches one |
| Issues and PRs are assigned to whoever opens them | Nothing for items made with `gh`. Dependabot PRs keep GitHub's default: no assignee, opened by `dependabot[bot]` |
| Another repository, a doc file or an ADR is named as a link | Nothing |
| A PR is a draft until it can merge | Nothing. A written rule ([git workflow](docs/agents/git-workflow.md#issue-branch-pr-squash-merge)) |
| Test first | Nothing (the PR says the new test failed before the fix) |
| Agent-shaped commits carry `Assisted-by: <tool>:<model-id>` (or `<tool>:auto`) | A warning from `scripts/publish-gate-check.sh` for a malformed line (`git log --grep Assisted-by`) |
| README and change log checked | Nothing (PR template tick-box) |

## Repo-only rules

- The Microsoft files `NIBBLES.BAS` and `QBASIC.EXE` may sit untracked in the repo root, copied there by the owner. A clean clone does not have them. They never go into git, an issue, a PR, a log or
  a CI artifact or cache, and their content is never pasted or printed. The one place they may be uploaded is the
  private oracle bucket ([ADR 0018](docs/decisions/0018-real-oracle-in-ci-from-s3.md)), and reading them from the
  bucket into the `oracle` job is the only other use ([ADR 0009](docs/decisions/0009-source-and-assets.md)). Stage only named paths: no `git add -A`, no `git add .`.
  What turns red: `tools/microsoft-files.test.ts`.
- Agent merge ([ADR 0011](docs/decisions/0011-agents-merge-after-a-pass.md)) has started: `verdict` is a required check in the `main` ruleset. An agent may squash-merge a PR when every required check is green and the verify-agent file `reviews/<pr>.md` says `verdict: pass` for the PR head. These paths stay with the owner: CI and workflows (this includes `.github/workflows/verdict.yml`, `tools/verdict.mjs`, `tools/verdict-fixtures.mjs` and `tools/verdict.test.ts`), the ruleset, `docs/verify-agent.md`, `docs/qa-agent.md` (planned), ADRs 0010, 0011, 0017 and 0018, and the licence. The owner merges a PR on those paths. Releases and signed tags stay the owner's. A fork PR or a Dependabot PR has no agent merge: the owner reviews it, because `oracle` is skipped for it and shows as passing. How a Dependabot PR gets a `verdict` is not decided; the owner settles it when the first one opens.
- Never update a fixture or hash to make a gate pass ([parity gates](docs/agents/parity-gates.md)).
- The oracle layer needs files only the owner has. If you cannot run it, say so in the PR. Do not fake a fixture.

## Verify cycle

This is how a PR is checked. `verdict` and `oracle` are required checks in the `main` ruleset ([#17](https://github.com/MikeSherman/qbasic-nibbles-port/issues/17)), and agent merge has started. Not live yet: the QA agent (step 3, B3b) and the oracle fixtures (B3). Until B3 the `oracle` job runs one probe program.

1. The author agent opens a PR for an issue, with tests and an `Assisted-by` trailer.
2. The verify agent ([ADR 0010](docs/decisions/0010-verify-agent-gate.md), B2) is a fresh agent run that did not write the PR, on another model family where one is reachable. It checks out the PR head sha, runs the tests and a scripted game, and reviews the diff against the ADRs, this file and the publish gate. It writes `reviews/<pr>.md`: line 1 `verdict: pass` or `verdict: fail`, the reviewed sha, the raw output of each command with its `exit:` line. Steps and format: [docs/verify-agent.md](docs/verify-agent.md).
3. The QA agent ([ADR 0017](docs/decisions/0017-qa-agent-called-by-the-verify-agent.md), B3b, [#13](https://github.com/MikeSherman/qbasic-nibbles-port/issues/13)) runs only for a PR that touches `src/sim`, `src/render`, `src/ui`, input, sound, the oracle patch or fixtures. It is another fresh run. It plays 2 to 3 new seeded games against fresh oracle frames and writes `reviews/<pr>-qa.md` (line 1 `qa: pass` or `qa: fail`). It needs the `oracle` job (B3). A QA fail makes the verdict `fail`.
4. The CI job `verdict` ([`verdict.yml`](.github/workflows/verdict.yml)) fails when the review file is missing, is not `pass`, has no command run with an exit line, or names a sha that is not an ancestor of the head. From B3b it also fails when QA is needed and missing.
5. A PR that falls behind `main` (and so every upper PR of a stack after the lower one merges) needs a merge of `main`, made by `gh pr update-branch <n>` (an API commit cannot be a merge). That merge changes files outside `reviews/`. The `verdict` job compares the PR's own change against the merge base, not the commit list, so a clean merge of `main` keeps a pass. An edit hidden in that merge does not. `tools/verdict.test.ts` has two cases for this: a clean merge (green) and a merge that hides an edit (red).
6. Merge: see "Repo-only rules". An agent may squash-merge when every required check is green and `reviews/<pr>.md` says `verdict: pass` for the head, and never a PR on an owner-only path. The owner merges those.

[docs/verify-agent.md](docs/verify-agent.md) holds the full steps and the review file format. `docs/qa-agent.md` (B3b) does not exist yet. A Dependabot PR has no review file, so its `verdict` stays red until the owner decides how it gets one (deferred until the first Dependabot PR opens).
