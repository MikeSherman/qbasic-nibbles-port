verdict: pass
pr: 0
reviewed-sha: 394d7fd500cd6ae8984612e065773b6ec5481608
base-sha: 20c2c179ef2aedbe690510f98ca5b34a974f927f
reviewer: Kiro agent run, read and run only, no push token
reviewer-model: unknown (Auto)
author-model: none (seeded fixture)
date: 2027-01-02T00:30:00Z
checks-run: npm test, diff read

Dry run of the verifier on the seeded clean PR. Not the review of any PR: the job never reads this file. Built with `node tools/verdict-fixtures.mjs clean <dir>`. To see `verdict` green on it, a PR number file `reviews/<n>.md` in that scratch repo names the head: the run below does that with n = 8.

## Commands and raw output
$ node tools/verdict-fixtures.mjs clean <scratch>/clean
{"base":"20c2c179ef2aedbe690510f98ca5b34a974f927f","head":"394d7fd500cd6ae8984612e065773b6ec5481608"}
exit: 0
$ cd <scratch>/clean && npm test
> node --test
✔ add
ℹ tests 1
ℹ pass 1
ℹ fail 0
exit: 0
$ git diff main..HEAD   (added and removed lines only)
+A second line.
exit: 0
$ node tools/verdict.mjs 8 20c2c179ef2aedbe690510f98ca5b34a974f927f <scratch head with reviews/8.md that names 394d7fd5...>
verdict: pass for PR 8 at <scratch head> (reviews/8.md binds the PR's own change)
exit: 0

## Findings
- [note] NOTES.md: one added line, no code change. Nothing to flag.

## Not checked
- Everything else: the fixture has no docs, ADRs or CI to review.
