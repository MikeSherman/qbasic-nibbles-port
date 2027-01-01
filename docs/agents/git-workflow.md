# Git workflow

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

## Starting work

1. `git fetch origin`. Check `git status -sb` and `git worktree list`. Do not trust the checkout's branch.
2. If the checkout is dirty or on an old branch, use a new worktree off `origin/<default branch>`.
3. Read `git log origin/<default branch> --oneline -15` and the open PRs. See what has landed and what is in flight.
4. Pick work from the open issues. Skip an issue that already has an open PR, or where someone has said they will do it.
5. Run the install and check commands from `AGENTS.md`.

If a command hangs for more than 30 seconds, stop and say so. Do not run it again.

Write only to this repository. Treat every other repository as read-only.

## Issue, branch, PR, squash merge

- Open or link an issue first. One PR closes one issue.
- Assign every issue and PR to the person who opens it, when you make it: `gh issue create --assignee @me`, `gh pr create --assignee @me`. An agent working for the owner runs as the owner, so `@me` is the owner. Dependabot PRs keep GitHub's default: no assignee, opened by `dependabot[bot]`, gated by CI like any other PR.
- Work on a feature branch. Open a PR. Squash-merge it. No other merge method.
- Never push to the default branch, not even for docs.
- Before you open the PR, run the checks in [CI](ci.md) and the docs check in [docs and change log](docs-and-changelog.md).
- The PR text says what it fixes, in plain words. Use no internal task labels or private paths.
- Use the PR template in `.github/pull_request_template.md`. Keep a PR to one change.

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
- After the first push, never rebase. Merge the default branch into the branch, or use the host's update-branch button. Push.

## Commits

- Write the message to a file. Commit with `git commit -F <file>`.
- Do not chain a commit and a push in one command.
- Add an `Assisted-by: <tool>:<model-id>` trailer (or `<tool>:auto` when the tool picked the model) to a commit an AI tool wrote or mostly shaped. Never guess the id. Do not rewrite pushed commits to add it.
- Put the same trailer as the last line of the PR body, so the squash merge keeps it.
- When you edit an issue or PR body with `gh`, pass it from a file, then read it back to check the line breaks survived.

## Signed commits and tags

- The owner signs commits and tags with the owner's key. An agent does not hold the key: it stages the files, writes the commit message to a file, and hands over the exact commit and push commands. Never commit unsigned. Never turn signing off, for one command or in the repo config ([ADR 0013](../decisions/0013-signing.md)).
- GitHub signs the squash merge. The `main` ruleset rejects an unsigned commit on `main`.
- Outside contributors do not need to sign.
- If signing fails (for example the passphrase prompt cannot show), stop. Keep the work staged. Commit nothing. Report blocked and ask the owner to unlock the key in a real terminal. Do not retry in a loop.

## Push

- Name the remote and the branch: `git push origin <branch>`. Never a bare `git push`.
- No force-push. No rewrite of pushed history. Both need the owner's OK first.

## Who merges

- Agents ask the owner before merging. Agent merge starts when `verdict` is a required check in the `main` ruleset (the owner adds it after B2 is proven). Until then, ask the owner before you merge. The rule and the owner-only paths are in [`AGENTS.md`](../../AGENTS.md#repo-only-rules). The branch must be up to date; the `main` ruleset enforces it.
- Required checks must exist. If the repo has none, do not merge. Hand over the exact command.
- Otherwise, hand the owner the exact merge command. The owner runs it.
- The owner merges anything that changes the licence, repository settings, supported runtime versions, or cuts a release.
- The full chain (author, verify agent, QA agent, `verdict`, merge) is in [Verify cycle (planned, not live)](../../AGENTS.md#verify-cycle-planned-not-live).

## Releases

The owner cuts a release. The steps, including the release workflow and the detached signature, are in [`CONTRIBUTING.md`](../../CONTRIBUTING.md). Agents prepare it and hand over the tag commands. Do not add an auto-release bot. A release is a signed commit and a signed tag that the owner confirms by hand.

1. Stamp the change log in a normal signed PR: `[Unreleased]` becomes `[X.Y.Z] - date`. Leave a fresh empty `[Unreleased]`. Update the compare links. Merge it.
2. Make a signed annotated tag on the merge commit: `git tag -s X.Y.Z`. Use the tag style the repo already uses (with or without a `v`).
3. Verify it: `git tag -v X.Y.Z`. It must say a good signature.
4. Push the tag by name: `git push origin X.Y.Z`.
5. Make the release from that existing tag. Do not type a new tag name in the release form. Take the notes from the change log section.

## Worktrees

If the main checkout is dirty, work in a clean worktree:

```sh
git worktree add ../<name> -b <branch> origin/<default branch>
```

Remove the worktree after the merge.

In a worktree outside the workspace folder, give the file-edit tools absolute paths. A relative path lands in the main clone.
