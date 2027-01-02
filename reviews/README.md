# Reviews

One file per PR, written by the verify agent ([docs/verify-agent.md](../docs/verify-agent.md), [ADR 0010](../docs/decisions/0010-verify-agent-gate.md)).

- `reviews/<pr>.md`: the review of PR `<pr>`. Line 1 is `verdict: pass` or `verdict: fail`. The CI job `verdict` reads it.
- `reviews/<pr>-qa.md`: the QA review for a PR that touches game code (planned, [ADR 0017](../docs/decisions/0017-qa-agent-called-by-the-verify-agent.md)). Line 1 is `qa: pass` or `qa: fail`.
- `reviews/dry-run-bad.md` and `reviews/dry-run-clean.md`: the two dry runs of the verifier. Not PR-numbered. The job ignores them.
- `reviews/_example.md`: the format, with made-up values. Not a review of any PR.

The file is committed after the reviewed commit. A later commit may touch only markdown files directly in `reviews/`, or merge `main` without changing the PR's own change. Any other change needs a new review.

Raw output in a review redacts home paths (`$HOME`, `<repo>`) and secrets, because the publish gate rejects private paths in any file.
