# 0009. Source and assets

- Status: accepted
- Date: 2026-12-31

## Context

NIBBLES.BAS and QBASIC.EXE are Microsoft files. They must not enter the repository or its history.

## Decision

NIBBLES.BAS is never committed; `*.BAS` in `.gitignore`. Oracle edits live as patch scripts that refuse to run on a source with other line content.

## Consequences

- Good: The Microsoft files stay out of git and out of its history.
- Bad: Every oracle run needs the owner's copies (later a private bucket, ADR 0018). A clean clone cannot run that layer.
