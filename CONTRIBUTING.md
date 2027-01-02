# Contributing

## Set up

Node is the version in `.nvmrc`.

```sh
npm ci
npm run check          # typecheck, lint, unit tests
npm run build
npm run test:browser   # needs: npx playwright install chromium firefox webkit
```

The oracle layer (real QBasic in DOSBox-X) needs `NIBBLES.BAS` and `QBASIC.EXE`, which are Microsoft's and are not in
this repository. Without them everything above still runs.

Install the pre-push hook once per clone: `scripts/install-hooks.sh`. It runs only on a local `git push`. Agents commit through the GitHub API, so they run `scripts/publish-gate-check.sh` on the tree before each commit instead. CI `publish-gate` runs on the PR either way.

## Change flow

1. Open or find an issue. One pull request closes one issue.
2. Branch from `main`: `feat/...`, `fix/...`, `docs/...`, `test/...` or `chore/...`. A stacked PR is the one case that branches from another branch ([stacked PRs](docs/agents/git-workflow.md#stacked-prs)).
3. Write the test first. Run the checks in the table in `AGENTS.md`.
4. Run `scripts/publish-gate-check.sh`. It fails on private paths, chat or task labels, and
   backdated commits.
5. Open a pull request with the template. It is squash-merged. CI must be green.
6. Update the README and `CHANGELOG.md`, or say they are unchanged.

Assign yourself to your issue or PR if you can. GitHub lets only people with access to the repository be assigned, so an outside contributor's issue or PR may stay unassigned until a maintainer picks it up. Dependabot PRs keep GitHub's default: no assignee, opened by `dependabot[bot]`, gated by CI like any other PR.

Outside contributors do not need to sign commits. Commits by the owner and by agents are signed: agents commit through the GitHub API, which signs them. The owner signs release tags.

A maintainer reruns the oracle on a fork PR: a fork gets no AWS access, so the `oracle` job (a required check, one probe program until build item B3) is skipped for it. GitHub shows a skipped job as passing ([docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution)), so review a fork PR and rerun `oracle` from a branch of this repository before merge ([ADR 0018](docs/decisions/0018-real-oracle-in-ci-from-s3.md)). How PRs are verified and merged: [Verify cycle](AGENTS.md#verify-cycle).

## Cutting a release

The owner cuts the release. Agents do step 1 themselves: the change-log stamp PR, through API commits and agent merge. The owner does steps 2 to 5: the signed tag, the tag push, the `.asc`, the publish and the signature check. Agents hand over those commands.

1. In a normal pull request, change `[Unreleased]` in `CHANGELOG.md` to `[X.Y.Z] - date`.
   Leave a fresh empty `[Unreleased]`. Merge it.
2. Sign the tag on the merge commit: `git tag -s X.Y.Z -m "X.Y.Z"`. Check it: `git tag -v X.Y.Z`.
3. Push the tag by name: `git push origin X.Y.Z`. The `Release` workflow builds the archive,
   attests it, and opens a draft release.
4. Download the archive and sign it: `gpg --armor --detach-sign qbasic-nibbles-port-X.Y.Z.zip`. Upload the
   `.asc` to the draft: `gh release upload X.Y.Z qbasic-nibbles-port-X.Y.Z.zip.asc`. Publish the draft.
5. Check both signatures. The release notes the workflow wrote show the commands.
