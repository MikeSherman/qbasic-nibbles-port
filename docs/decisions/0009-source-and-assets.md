# 0009. Source and assets

- Status: accepted
- Date: 2026-12-31

## Context

NIBBLES.BAS and QBASIC.EXE are Microsoft files. They must not enter the repository or its history.

## Decision

NIBBLES.BAS is never committed; `*.BAS` in `.gitignore`. Oracle edits live as patch scripts that refuse to run on a source with other line content. Neither Microsoft file goes into git, an issue, a PR, a log, a CI artifact or a CI cache, and neither is printed. The one place they are uploaded is the private oracle bucket ([ADR 0018](0018-real-oracle-in-ci-from-s3.md)), and the `oracle` job is the one place that reads them from it.

## Consequences

- Good: The Microsoft files stay out of git and out of its history.
- Bad: Every oracle run needs the owner's copies (locally) or the private bucket (ADR 0018). A clean clone cannot run that layer.
