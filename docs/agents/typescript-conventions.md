# TypeScript conventions

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

- `src/sim` and `src/render` are deterministic ([ADR 0015](../decisions/0015-determinism-rules.md)): no `Date`, no
  `Math.random`, no timers, no DOM or Node imports, no import of `ui`, `audio` or `tools`. ESLint bans them there and
  `tools/lint-determinism.test.ts` fails if a ban is weakened.
- Strict TypeScript, no `any`. Tests sit next to the code as `*.test.ts`. Browser tests are `e2e/*.pw.ts`.
- Versions are pinned exactly in `package.json`. A bump is its own PR. The Playwright image tag in
  `.github/workflows/ci.yml` must equal `@playwright/test` in `package-lock.json` (`e2e/check-image-pin.mjs`).
