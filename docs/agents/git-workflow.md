# Git workflow

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

## Starting work

1. `git fetch origin`. Check `git status -sb` and `git worktree list`. Do not trust the checkout's branch.
2. If the checkout is dirty or on an old branch, use a new worktree off `origin/<default branch>`.
3. Read `git log origin/<default branch> --oneline -15` and the open PRs. See what has landed and what is in flight.
4. Pick work from the open issues. Pick an issue that has no open PR and no open sub-issue, and where nobody has said they will do it.
5. Run the install and check commands from `AGENTS.md`.

If a command hangs for more than 30 seconds, stop and say so. Do not run it again.

Write only to this repository. Treat every other repository as read-only.

## Issue, branch, PR, squash merge

- Open or link an issue first. One PR closes one issue. One exception: the seeded bad PR of build item B4b ([#14](https://github.com/MikeSherman/qbasic-nibbles-port/issues/14)) is opened as a draft and closed without a merge. A separate small PR records the result and carries `Closes #14`.
- Assign every issue and PR to the person who opens it, when you make it: `gh issue create --assignee @me`, `gh pr create --assignee @me`. An agent working for the owner runs as the owner, so `@me` is the owner. Dependabot PRs keep GitHub's default: no assignee, opened by `dependabot[bot]`, gated by CI like any other PR.
- Work on a feature branch. Open a PR. Squash-merge it. No other merge method.
- Open every PR as a draft: `gh pr create --draft --assignee @me`. Mark it ready (`gh pr ready <n>`) only when it can be merged: every required check is green and `reviews/<pr>.md` says `verdict: pass` for the head (and `qa: pass` where [QA](../decisions/0017-qa-agent-called-by-the-verify-agent.md) applies). An upper PR of a stack stays a draft until the lower PR is merged.
- Never push to the default branch, not even for docs.
- Before you open the PR, run the checks in [CI](ci.md) and the docs check in [docs and change log](docs-and-changelog.md).
- The PR text says what it fixes, in plain words. Use no internal task labels or private paths.
- Use the PR template in `.github/pull_request_template.md`. Keep a PR to one change.

## Sub-issues

- Split an issue into sub-issues when its work needs more than one PR or more than about a day. Split only an existing issue. Do not open new top-level work.
- Create each with `gh issue create --parent <n> --assignee @me`. Order them with `gh issue edit <n> --add-blocked-by <m>`.
- Each sub-issue is closed by one PR. Never put the parent in `Closes`. Close the parent by hand when its last sub-issue is closed.
- List the split in the parent's body and keep the plan's order. Do not split an issue the owner marked "keep whole".
- Keep the parent and its sub-issues on the same milestone by hand. GitHub does not copy it.

## Stacked PRs

Stack only when the second change needs the first and cannot wait for its merge. `verdict` is a required check, so stacking is allowed.

- At most two PRs deep. Each PR has its own issue (a sub-issue, when the issue was split) and uses the PR template. Give its base in the template.
- The lower PR targets `main`. The upper PR targets the lower PR's branch, and is cut from it.
- Merge the lower PR first. Never merge an upper PR into a lower branch. The `main` ruleset does not cover that branch, so nothing checks it.
- Put `Closes #<issue>` in each PR body, never in a commit message. GitHub ignores the keyword while the PR targets a branch other than `main`, so it counts once the PR targets `main`.
- Before the lower PR merges, retarget the upper PR to `main`: `gh pr edit <upper> --base main`. Only then merge the lower PR. Keep the upper PR a draft until the lower PR has merged and its checks are green again.
- Do not merge the lower PR while the upper PR still targets the lower branch. The merge deletes the lower branch, and a deleted base branch closes the upper PR. A closed PR cannot be reopened or given a new base. The dry run showed this. The repository deletes merged branches on its own (`delete_branch_on_merge` is on) and the merge command in the dry run also passed `--delete-branch`, so the run does not show which of the two closed it. Either one does.
- After the lower PR is squash-merged, bring the upper branch up to date with `gh pr update-branch <n>` (a merge of `main`, never `--rebase`). See "Keeping a branch up to date". The squash holds the lower PR's change as one new commit, so a file that both sides changed gives a conflict (add/add for a new file, a content conflict for an existing one). Make the merge clean first: commit to the upper branch, through the API, the conflicting files as they should end up (the upper branch's version, which holds both changes), then run `gh pr update-branch <n>`. If that is not possible, it is an unclear case: ask the owner. Wait for every required check. Get a new verdict for the new head. Then mark the PR ready.
- Never rebase. Never force-push. The usual stack repair needs both, so use the merge of `main` above.

### What a dry run showed

A docs-only stack of two PRs was run on 2027-01-01. The lower PR was squash-merged with its branch deleted.

- CI runs on a draft PR, and on a PR whose base is not `main`. Marking a draft ready did not start a new run.
- GitHub ignores `Closes #N` in a PR body while the PR does not target `main`. The link showed on the lower PR and not on the upper one.
- The upper PR was closed, not retargeted, when its base branch was deleted. It could not be reopened or re-based.
- Merging `main` into the upper branch gave an add/add conflict, as above.

### What a second dry run showed

A second docs-only stack (lower [#34](https://github.com/MikeSherman/qbasic-nibbles-port/pull/34), upper [#35](https://github.com/MikeSherman/qbasic-nibbles-port/pull/35)) ran the retarget step on 2027-01-01.

- `gh pr edit <upper> --base main` on a draft upper PR, with both PRs green, kept it open. It did not start a new CI run. Its diff then showed the lower PR's change too, and `Closes #N` now linked the issue.
- The lower PR was then squash-merged with `--delete-branch`. The upper PR stayed open, a draft, with base `main`. It showed `mergeable: CONFLICTING` and `mergeStateStatus: DIRTY`.
- The conflict was a plain content conflict, not add/add: both sides added a line at the end of an existing file. Resolve it by keeping both lines, in a merge commit of `main` into the upper branch. No rebase, no force-push.
- The rule works as written. Retarget first, merge the lower PR, then bring the upper branch up to date with `gh pr update-branch`. (This dry run resolved the conflict with a local merge commit; agents now use an API commit and `update-branch`, because an API commit cannot be a merge.)

## Branch names

Name a branch by intent: `feat/...`, `fix/...`, `docs/...`, `test/...`, `chore/...`.

## Commit subjects

Use a Conventional-Commits-like subject with the issue and PR numbers. The squash merge uses the PR title, so write the PR title the same way.

```text
feat(ui): add the settings page (#69)
fix(parser): bound the input length (#149) (#150)
docs(readme): refresh the install steps (#137) (#138)
```

- Types: `feat`, `fix`, `test`, `docs`, `chore`. The scope is the area of the code and is optional.
- The subject is imperative and lower-case.
- The body says what was measured, not only what changed.

## Keeping a branch up to date

- Before the first push, you may rebase.
- After the first push, never rebase and never force-push.
- Bring a branch up to date with `gh pr update-branch <n>` (a merge of the base into the branch, never `--rebase`). GitHub makes that merge commit. An API commit cannot: `createCommitOnBranch` makes single-parent commits only. [GitHub docs](https://docs.github.com/en/rest/pulls/pulls#update-a-pull-request-branch): the endpoint "updates the pull request branch with the latest upstream changes by merging HEAD from the base branch into the pull request branch".
- Proven on 2027-01-02 on a throwaway PR (#42, closed, not merged): `gh pr update-branch 42` made a 2-parent merge commit `f072bfd`, committer GitHub, `verification.verified` true, reason `valid`. Read every such merge commit the same way.
- If `update-branch` refuses with "Cannot update PR branch due to conflicts" (seen on the same probe), commit the branch's own conflicting files through the API so the merge is clean, then run `update-branch` again. If that is not possible, it is an unclear case: ask the owner. Right after an API commit, wait a few seconds: `update-branch` can fail with "head sha didn't match" until GitHub sees the new head.

## Commits

- Write the message to a file. Make the commit through the API (see "Signed commits and tags"), with the file as the message. Local `git commit` is for a local check only and is never pushed.
- Add an `Assisted-by: <tool>:<model-id>` trailer (or `<tool>:auto` when the tool picked the model) to a commit an AI tool wrote or mostly shaped. Never guess the id. Do not rewrite pushed commits to add it.
- Put the same trailer as the last line of the PR body, so the squash merge keeps it.
- When you edit an issue or PR body with `gh`, pass it from a file, then read it back to check the line breaks survived.

## Signed commits and tags

- An agent holds no signing key. It makes each commit through the GitHub API, which signs it with GitHub's key: `gh api graphql` with the `createCommitOnBranch` mutation (file contents base64, `expectedHeadOid` set to the branch head, the message as `headline` and `body`). Create the branch first with `gh api repos/MikeSherman/qbasic-nibbles-port/git/refs`. Then `git fetch origin` and point the local branch at the new commit (`git merge --ff-only origin/<branch>`).
- After every such commit, read it: `gh api repos/MikeSherman/qbasic-nibbles-port/commits/<sha> --jq .commit.verification`. `verified` must be `true`. If it is not, stop, report blocked with the raw output, and change nothing else.
- The API commit is also the push. The owner does not sign or push agent commits. Stop and ask the owner only when the change needs a CI change (an owner-only path) or the way forward is unclear.
- The owner signs release tags (see Releases). Never commit unsigned. Never turn signing off, for one command or in the repo config ([ADR 0013](../decisions/0013-signing.md)).
- GitHub signs the squash merge. The `main` ruleset rejects an unsigned commit on `main`.
- Outside contributors do not need to sign.
- If the API refuses the commit or does not mark it Verified, stop. Report blocked with the raw output. Do not retry in a loop, do not push an unsigned commit, and do not turn signing off.

## Push

- A commit made through the API is already on the remote branch. Do not also run `git push`. The pre-push hook never runs for it, so run `scripts/publish-gate-check.sh` on the tree before each API commit. CI `publish-gate` still runs on the PR. Never a bare `git push`.
- No force-push. No rewrite of pushed history. Both need the owner's OK first.

## Who merges

- An agent may squash-merge when every required check is green and `reviews/<pr>.md` says `verdict: pass` for the head (and `qa: pass` where QA applies, once it is built). Agent merge has started: `verdict` is a required check in the `main` ruleset ([ADR 0011](../decisions/0011-agents-merge-after-a-pass.md)). The branch must be up to date; the `main` ruleset enforces it.
- The owner merges a PR on an owner-only path (CI and workflows, the ruleset, `docs/verify-agent.md`, ADRs 0010, 0011, 0017 and 0018, the licence), a fork PR and a Dependabot PR. The list is in [`AGENTS.md`](../../AGENTS.md#repo-only-rules). Hand the owner the exact merge command. The owner runs it.
- Required checks must exist. If the repo has none, do not merge. Hand over the exact command.
- The owner merges anything that changes the licence, repository settings, supported runtime versions, or cuts a release.
- The full chain (author, verify agent, QA agent, `verdict`, merge) is in [Verify cycle](../../AGENTS.md#verify-cycle).

## When to ask the owner

A choice is **clear** when one path is plainly best and a wrong pick is cheap to undo. The agent picks, says what it picked, and goes on. Examples: fix a typo a check found, bring a branch up to date with `gh pr update-branch`, retry a flaky CI job once.

A choice is **unclear** when any of these is true. Stop and ask the owner:

1. It needs a sign-in, key or permission only the owner has.
2. It spends money past what the owner approved.
3. It cannot be undone, or it deletes someone's work.
4. It changes CI, the ruleset or an owner-only path.
5. It weakens a gate, a fixture or a parity check.
6. It changes what the product does or claims (scope, README promises).
7. It has two or more good paths, and a wrong pick costs a redo.
8. It is one the owner said they will decide.

Examples: a spike fails (fallback or more tries), adding a required check, changing a fixture to make a test pass, a bigger AWS machine.

## Releases

The owner cuts a release. The steps, including the release workflow and the detached signature, are in [`CONTRIBUTING.md`](../../CONTRIBUTING.md). Agents do step 1 themselves (the change-log stamp PR, through API commits and agent merge). The owner does steps 2 to 5: the signed tag, the tag push, the `.asc`, the publish. Agents hand over those commands. The steps match `CONTRIBUTING.md`. Do not add an auto-release bot. A release is a signed commit and a signed tag that the owner confirms by hand.

1. Agent: stamp the change log in a normal PR with API commits: `[Unreleased]` becomes `[X.Y.Z] - date`. Leave a fresh empty `[Unreleased]`. Update the compare links. Merge it.
2. Owner: sign an annotated tag on the merge commit (`git tag -s X.Y.Z`, in the tag style the repo already uses) and verify it (`git tag -v X.Y.Z`). It must say a good signature.
3. Owner: push the tag by name: `git push origin X.Y.Z`. The `Release` workflow builds the archive, attests it, and opens a draft release from that existing tag.
4. Owner: sign the archive, upload the `.asc` to the draft, and publish the draft. The owner publishes the release.
5. Owner: check both signatures.

## Worktrees

If the main checkout is dirty, work in a clean worktree:

```sh
git worktree add ../<name> -b <branch> origin/<default branch>
```

Remove the worktree after the merge.

In a worktree outside the workspace folder, give the file-edit tools absolute paths. A relative path lands in the main clone.
