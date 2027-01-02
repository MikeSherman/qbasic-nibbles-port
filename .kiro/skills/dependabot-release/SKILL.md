---
name: dependabot-release
description: Review the open Dependabot PRs on qbasic-nibbles-port, plan the merge order, check each minor or major changelog against this codebase, merge them one at a time with the full local gate, and prepare a release up to the owner-only steps. Use when asked to "merge the Dependabot PRs", "do the dependency run" or "cut a release after the bumps".
---

# Dependabot PRs: review, ordered merges, release

Rules live in the repo docs. This file is the order of work and the traps. Read first:
[`AGENTS.md`](../../../AGENTS.md), [git workflow](../../../docs/agents/git-workflow.md),
[testing](../../../docs/agents/testing.md), [CI](../../../docs/agents/ci.md),
[docs and change log](../../../docs/agents/docs-and-changelog.md),
[parity gates](../../../docs/agents/parity-gates.md) and
[`CONTRIBUTING.md`](../../../CONTRIBUTING.md#cutting-a-release).

Stop points: a step marked **STOP (owner)** is the owner's. Print the exact command, report blocked,
and do nothing else until told. You never merge the release PR, sign or push the tag, sign the zip,
or publish.

Never stage, copy, print or upload `NIBBLES.BAS` or `QBASIC.EXE`
([ADR 0009](../../../docs/decisions/0009-source-and-assets.md)). Stage only named paths.

## Who merges

- The owner merges every Dependabot PR. A Dependabot PR has no review file, so `verdict` is red on it.
  How it gets a verdict is not decided; the owner settles it when the first one opens
  ([ADR 0011](../../../docs/decisions/0011-agents-merge-after-a-pass.md)). Until then the agent
  prepares and checks each PR, and hands the owner the exact `gh pr merge <n> --squash` command.
- A PR that touches CI always waits for the owner. That includes every `github-actions` bump and a
  `@playwright/test` bump (it changes the image pin in `.github/workflows/ci.yml`).
- A Node version change (`.nvmrc`) waits for the owner.

## 1. Review (read-only)

1. `git fetch origin`. Work only in worktrees (step 4). Never switch the main checkout.
2. `gh pr list -R MikeSherman/qbasic-nibbles-port --author "app/dependabot" --state open --json number,title,headRefOid,mergeStateStatus,files`
   Record each head sha. `gh pr checks <n>` must show the required checks green: `check`, `browser`,
   `secrets-scan`, `publish-gate`, `fixture-guard`, `oracle` and `verdict`; see
   [CI](../../../docs/agents/ci.md#required-checks). `oracle` is skipped for a Dependabot PR and shows as
   passing, and `verdict` is red until the owner settles how it gets one.
3. Per PR: package, from and to, level (patch, minor, major), direct or transitive (`npm ls <pkg>`),
   files touched (`gh pr diff <n> --name-only`). A GitHub Action bump touches only a workflow file.
4. Write the result to a review note (a table). Tag each fact verified or assumed.

## 2. Changelog check (every minor and major bump; patches only if the lockfile moves something odd)

- Read the release notes for every version between from and to (`gh release view`, or the
  changelog; for a package without releases, the commit list in the Dependabot PR body).
- For each changed, added or removed feature, search this repo for use with `git grep`, excluding
  `package-lock.json` and `CHANGELOG.md`. Check the config files that matter: `eslint.config.js`,
  `vite.config.ts`, `tsconfig.json`, `playwright.config.ts`, `.github/workflows/`.
- Report a table: changelog item, used here (yes/no), search and result. Say so when something was
  not searched. A breaking change that is used stops that PR until the owner decides.
- `@playwright/test` and the image tag: the image tag in `.github/workflows/ci.yml` must equal the
  version in `package-lock.json`. `e2e/check-image-pin.mjs` fails the `browser` job if not. A red
  Dependabot PR for it needs the pin fixed in an API commit. The fix touches a workflow, which is an owner-only path, so the owner merges it.
- TypeScript hold: `.github/dependabot.yml` ignores TypeScript major and minor bumps on purpose.
  `typescript-eslint` supports TypeScript below 6.1 only. Do not lift the ignore, and do not merge a
  TypeScript major or minor by hand. Only the owner changes it, when `typescript-eslint` supports 7.
- Determinism: a bump of `vite`, `vitest`, `typescript` or `eslint` can change the build or the lint
  bans that keep sim and render code deterministic. Read
  [TypeScript conventions](../../../docs/agents/typescript-conventions.md) and watch
  `tools/lint-determinism.test.ts` in the gate.

## 3. Merge order

1. Patch bumps first.
2. Then minor, then major.
3. A PR that touches no lockfile (a GitHub Action bump) never conflicts with the npm PRs. Slot it
   anywhere after the patches. It still waits for the owner.
4. A package family goes back to back with no other merge between (for example the
   `@typescript-eslint/*` plugin and parser). Put the PR with the bigger lockfile change first. The
   second one is then often conflicted or already satisfied.
5. Write the order and the reason for each place before the first merge.

## 4. Merge, one PR at a time

For each PR, in order:

1. Re-read its head: `gh pr view <n> --json headRefOid,mergeStateStatus`. After any merge the other
   PRs are behind and Dependabot may have rebased them. A new head means: diff it again
   (`gh pr diff <n>`) and confirm it is still only its own change plus the lockfile.
2. Bring it up to date: comment `@dependabot rebase` and wait about 4 minutes. If Dependabot does not
   answer, run `gh pr update-branch <n>` (never `--rebase`). Never rebase or force-push yourself
   ([keeping a branch up to date](../../../docs/agents/git-workflow.md#keeping-a-branch-up-to-date)).
3. If Dependabot answers that the package "is up-to-date now, so this is no longer needed" and
   closes the PR, an earlier merge superseded it. That counts as done. Note it. Do not reopen it.
4. Make a fresh worktree on the PR head, with its own install (do not symlink `node_modules`):
   ```sh
   git fetch origin pull/<n>/head:dep-<n>
   git worktree add ../nibbles-wt-<n> dep-<n>
   cd ../nibbles-wt-<n> && npm ci
   ```
   A bump changes `node_modules`, so a linked copy would test the wrong versions. This overrides the
   symlink advice in [worktrees](../../../docs/agents/git-workflow.md#worktrees) for dependency PRs.
   After a rebase or `update-branch` the head moves and the branch name cannot be fetched again.
   In the same worktree:
   ```sh
   git fetch origin pull/<n>/head && git checkout --detach FETCH_HEAD && npm ci
   git rev-parse HEAD   # must equal headRefOid from gh pr view
   ```
5. Run the local gate on that head (see below). Run it again after every rebase or `update-branch`
   that follows a merge, on the new head. A green result on the old head does not count.
6. Re-read the head sha, `mergeStateStatus` (must be `CLEAN`) and the check list one last time. If
   the head moved since the gate, run the gate again.
7. README and CHANGELOG: Dependabot PRs do not edit them, so before each merge post a comment on the
   PR: `gh pr comment <n> --body "README and CHANGELOG checked, no change needed"` (`... checked, CI
   action bump` for a workflow-only PR). Record the merges once, in the release PR (step 5.2). Do not
   add a CHANGELOG line per PR: two PRs editing `[Unreleased]` conflict.
8. Merge only as "Who merges" allows: `gh pr merge <n> --squash`. Never another method.
9. Record the merge sha. Remove the worktree and branch: `git worktree remove ../nibbles-wt-<n>`,
   `git branch -D dep-<n>`.

After the last merge, run the whole gate once more on a worktree of fresh `origin/main`.

## The local gate

Per head, in the PR's own worktree:

| step | command |
|---|---|
| install | `npm ci` (never `npm install`). Once per machine: `npx playwright install chromium firefox webkit` |
| typecheck, lint, unit tests | `npm run check` |
| build | `npm run build` |
| browsers, all engines | `npm run test:browser` |
| publish gate | `scripts/publish-gate-check.sh` |

Notes:

- A `@playwright/test` bump changes the browser build the tests need: run the install line again
  after its `npm ci`. "Executable doesn't exist" means `node_modules` or the browsers are stale.
- Report which engines ran. Chromium, Firefox and WebKit all run in `npm run test:browser`.
- The count of tests is printed by `npm run check`. Compare it with the previous run. A change in the
  count is a finding.
- Firefox inside a sandboxed agent shell on macOS can fail with `browserContext.newPage: Target
  crashed`. Run `MOZ_DISABLE_CONTENT_SANDBOX=1 npm run test:browser` for that run only. Never set it
  in CI or in the owner's own terminal. Never skip Firefox to get a pass. If it still fails, try the
  same run on a clean `origin/main` worktree first.
- A leftover `vite preview` server from an earlier run can hold the port and make every Playwright
  step fail in under a second ("already used"). Do not kill a process you did not start. Report it.
- Oracle suite: the Nibbles oracle is not built yet (plan build item B3;
  [ADR 0018](../../../docs/decisions/0018-real-oracle-in-ci-from-s3.md)). Until it exists, say "oracle
  not run: not built yet" in the report and do not invent a command or substitute your own data. Once
  it exists, run it on the final `origin/main`, and per PR when the bump is `vite`, `typescript`,
  `vitest` or `@playwright/test`, with the commands in [`oracle/README.md`](../../../oracle/README.md). It
  needs the owner's `NIBBLES.BAS` and `QBASIC.EXE`. If they are missing, say so.
- Never change a fixture or hash to pass a gate ([parity gates](../../../docs/agents/parity-gates.md)).

## 5. Release

Only after every PR is merged or closed as superseded. Use the next patch number unless an open
milestone owns the release (`gh api repos/MikeSherman/qbasic-nibbles-port/milestones`). Tags are bare
(`0.1.1`, no `v`).

1. Open an issue "Release X.Y.Z". Then:
   `git fetch origin && git worktree add ../nibbles-wt-release -b release/X.Y.Z origin/main`, and `npm ci` there.
2. Stamp, as [`CONTRIBUTING.md`](../../../CONTRIBUTING.md#cutting-a-release) step 1 says: `CHANGELOG.md`
   (`[Unreleased]` becomes `[X.Y.Z] - date`, a fresh empty `[Unreleased]`, compare links), and the
   `version` in `package.json` and `package-lock.json`. Under Changed, add one Dependencies line
   listing every merged bump with its PR number, for example: "Dependencies: `vite` 8.4.6 -> 8.4.7
   (#12), ... Each was checked by CI and the browser tests before its merge." Name a PR closed as
   superseded and why. Say when an Action bump does not change what it runs (`secrets-scan.yml` pins
   the scanner `version:` apart from the action SHA). Check the entries against
   `git log <last-tag>..origin/main`. README names no version: say "README unchanged" in the PR.
3. `npm ci`, `npm run check`, `npm run build`, `scripts/publish-gate-check.sh`.
4. Write the commit message to a file, with `Assisted-by:` as in
   [git workflow](../../../docs/agents/git-workflow.md#commits). Commit the named files only through
   the GitHub API, as in [git workflow](../../../docs/agents/git-workflow.md#signed-commits-and-tags),
   and check `.commit.verification.verified` is `true`. If it is not, do not retry in a loop, and
   **STOP (owner)** with the raw output.
5. Open the PR (`Closes #<issue>`, body ends with the `Assisted-by:` line). Wait for the required
   checks. If it goes BEHIND `main`, run `gh pr update-branch <n>` and wait for the checks again. On a
   conflict, commit the branch's own conflicting files through the API so the merge is clean, then run `gh pr update-branch <n>` again. An API commit cannot be a merge. If that is not possible, stop: it is an unclear case, and the owner decides.
   **STOP (owner): merge the release PR.** Never merge it yourself.
6. **STOP (owner): the tag.** Give:
   ```sh
   git fetch origin && git tag -s X.Y.Z -m "X.Y.Z" <merge-sha>
   git tag -v X.Y.Z
   git push origin X.Y.Z
   ```
7. `release.yml` runs on the tag and makes a draft with the zip and the `.sigstore.json`. Check it:
   `gh run list --workflow release.yml`, `gh release view X.Y.Z --json isDraft,assets`. Download into an
   empty folder and run `gh attestation verify qbasic-nibbles-port-X.Y.Z.zip -R MikeSherman/qbasic-nibbles-port`.
8. **STOP (owner): sign and upload the `.asc`.** Give:
   ```sh
   echo test | gpg --clearsign
   gh release download X.Y.Z -R MikeSherman/qbasic-nibbles-port -p "*.zip"
   gpg --armor --detach-sign qbasic-nibbles-port-X.Y.Z.zip
   gh release upload X.Y.Z qbasic-nibbles-port-X.Y.Z.zip.asc -R MikeSherman/qbasic-nibbles-port
   ```
9. Check both signatures with the commands in the draft's release notes, in an empty folder. Use
   `gh release download`, not the browser's "Source code (zip)". Quote the raw output in the report.
10. **STOP (owner): publish.** Give `gh release edit X.Y.Z --draft=false -R MikeSherman/qbasic-nibbles-port`.
11. After it, `gh release view X.Y.Z --json isDraft,assets` shows not a draft, with the zip, the
    `.asc` and the `.sigstore.json`. Remove the worktrees and the local release branch (the remote
    branch is deleted by the squash merge; check with `git ls-remote`).

## Report

End with: the merge table (PR, head tested, rebase method, local result, CI, merge sha), PRs closed as
superseded, the changelog table, anything not run (say which, including the oracle), and every open
owner step with its command.
