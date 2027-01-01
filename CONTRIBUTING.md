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

Install the pre-push hook once per clone: `scripts/install-hooks.sh`.

## Change flow

1. Open or find an issue. One pull request closes one issue.
2. Branch from `main`: `feat/...`, `fix/...`, `docs/...`, `test/...` or `chore/...`.
3. Write the test first. Run the checks in the table in `AGENTS.md`.
4. Run `scripts/publish-gate-check.sh`. It fails on private paths, chat or task labels, and
   backdated commits.
5. Open a pull request with the template. It is squash-merged. CI must be green.
6. Update the README and `CHANGELOG.md`, or say they are unchanged.

Outside contributors do not need to sign commits. The owner's own commits are signed.

## Cutting a release

The owner does this. Agents prepare it and hand over the commands.

1. In a normal pull request, change `[Unreleased]` in `CHANGELOG.md` to `[X.Y.Z] - date`.
   Leave a fresh empty `[Unreleased]`. Merge it.
2. Sign the tag on the merge commit: `git tag -s X.Y.Z -m "X.Y.Z"`. Check it: `git tag -v X.Y.Z`.
3. Push the tag by name: `git push origin X.Y.Z`. The `Release` workflow builds the archive,
   attests it, and opens a draft release.
4. Download the archive and sign it: `gpg --armor --detach-sign qbasic-nibbles-port-X.Y.Z.zip`. Upload the
   `.asc` to the draft: `gh release upload X.Y.Z qbasic-nibbles-port-X.Y.Z.zip.asc`. Publish the draft.
5. Check both signatures. The release notes the workflow wrote show the commands.
