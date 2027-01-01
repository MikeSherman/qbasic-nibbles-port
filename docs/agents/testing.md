# Testing

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

## Test first

- New logic gets a test. Write the test first and watch it fail.
- A bug fix gets a test that fails without the fix.
- Trivial changes (a typo, a rename) need no new test.

## Review before the PR

- Before you open a PR, run a review pass and the tests. Use a second agent for the review where you can. Once the verify gate is built (B2), the verify agent does this and writes `reviews/<pr>.md` ([Verify cycle](../../AGENTS.md#verify-cycle-planned-not-live)).

## Prove it on a real input

Passing tests are not enough when the test inputs are made up.

- Before you call a change done, run the code once on a real input. Use a captured file, a real request, or the real command.
- Prefer fixtures captured from the real thing over fixtures you wrote.
- If you cannot run a real input, say so in the PR.

## Never bend a test to pass

- Do not change a fixture, a snapshot or an expected value just to turn a test green. Find the cause.
- If the expected value is truly wrong, change it in its own commit and say why in the PR.

## Per-stack checks

The test and static-check commands are in [`AGENTS.md`](../../AGENTS.md#setup-and-per-stack-checks). Repo-only test notes (browser tests, slow suites, local-only tools) go here:

- Unit and tool tests: `npm test` (vitest). Browser tests: `npm run build && npm run test:browser` (Playwright, three engines).
  CI runs them in the pinned Playwright image; a local run needs `npx playwright install chromium firefox webkit`.
- The oracle layer needs the owner's `NIBBLES.BAS` and `QBASIC.EXE`. A clean clone runs everything except it. The oracle is not built yet (B3).
- Gate rules: [parity gates](parity-gates.md). Code rules: [TypeScript conventions](typescript-conventions.md).
