# Parity gates

For AI coding agents. Part of [`AGENTS.md`](../../AGENTS.md). A repo may override any line here.

A parity gate is a test that compares the port with the oracle (real QBasic in DOSBox-X): cell hashes, key scripts,
pixel crops.

- Never change a fixture, a hash or a gate test to make a gate pass. Find the cause.
- If the original really differs from what the fixture says, change the gate in its own PR and add the label
  `fixture-change`. The CI job `fixture-guard` fails a PR that touches a gate file without the label
  (`tools/check-fixture-change.mjs`). Gate files are `fixtures/`, `oracle/fixtures/`, `src/**/__fixtures__/` and `*-gate.test.ts`. None exist yet.
- Fixtures hold hashes, small crops and key scripts. They never hold a Microsoft file, a copy of its bytes or a
  raw dump of the game source ([ADR 0009](../decisions/0009-source-and-assets.md)). `tools/microsoft-files.test.ts`
  fails when one is tracked.
- `NIBBLES.BAS` and `QBASIC.EXE` stay untracked in the repo root (gitignored). Do not copy them anywhere a
  commit, a CI artifact, a cache or a log can reach.
