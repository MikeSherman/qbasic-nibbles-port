# qbasic-nibbles-port

A web port of `NIBBLES.BAS`, the snake game that shipped with Microsoft QBasic (1990), written in TypeScript. The
goal is a port that matches real QBasic 1.1 running in DOSBox-X, and a repo that shows how that was checked.

**Status: set-up only.** This repository has the project rules, the CI, the decision records and a blank text
screen. There is no game yet and no claim below is met yet. The decisions are in [docs/decisions/](docs/decisions/README.md). The build
items B1 to B8 are open as [issues](https://github.com/MikeSherman/qbasic-nibbles-port/issues). It is not released, and `CHANGELOG.md` has no version yet.

## What it will claim when it is done

Release 0.1.0 is done when every line here holds. Each line names the check that will back it.

1. **Cells.** On a fixed set of scripted games (1 and 2 players, colour and mono, each level's start, death, Game Over,
   play again, invalid input, negative score, snake over a wall), every tick and every wait screen has 0 differing
   cells (character and attribute byte) between the port and real QBasic 1.1 in DOSBox-X. The cursor position is
   compared, its blink is not.
2. **Random scripts.** Seeded random key scripts also give 0 differing cells. The count of scripts is stated here once the set exists. They run nightly on `main` and by the QA agent (planned).
3. **Pixels, chosen frames.** About 12 named frames are 0 px different from the real DOSBox-X frame on the built page
   in Chromium, Firefox and WebKit.
4. **Sound.** Each `PLAY` string and the tick it fires on match the original (the source has four `PLAY` strings and
   no `SOUND` call). A DX-CAPTURE recording compare runs in the `oracle` job ([ADR 0008](docs/decisions/0008-sound.md)).
5. **Headless.** The simulation runs in Node from (settings, key script, seed), with committed fixtures.
6. **Process.** Every PR has an issue, a signed squash merge and a verify-agent verdict, and the repo holds `reviews/`, the decision records, `CHANGELOG.md`, `SECURITY.md`, `NOTICE` and the licence. The verify-agent gate is built (B2, [#5](https://github.com/MikeSherman/qbasic-nibbles-port/issues/5)) and `verdict` is a required check, so an agent may merge a PR with `verdict: pass`. The owner merges a PR on an owner-only path, a fork PR and a Dependabot PR.
7. **Original quirks kept and listed** ([ADR 0019](docs/decisions/0019-original-quirks-kept.md)).

## What it does not claim

- Pixel parity on every tick, only on the listed frames.
- Wall-clock speed. The original's speed varies up to 2x from run to run, so ticks are compared, not time.
- Real hardware. The oracle is DOSBox-X with an EGA machine; the palette is DOSBox-X's, not a monitor's.
- The waveform on a PC speaker, key-repeat timing, keyboard layouts, or the blink phase of the cursor.
- Other QBasic versions or other copies of the game. "Every copy found" is the widest claim made.
- Anything that needs Microsoft's files on a clean clone. The fixture layer runs without them. The oracle layer needs
  the Microsoft files: the owner's local copies, and a private S3 bucket for CI ([ADR 0018](docs/decisions/0018-real-oracle-in-ci-from-s3.md), [docs/oracle-ci.md](docs/oracle-ci.md)). Until B3, the `oracle` job runs one probe program only.
- A fork PR gets no oracle run. GitHub shows the skipped `oracle` as passing ([docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution)), so the owner reviews a fork PR and reruns `oracle` from a branch of this repository before merge. A Dependabot PR gets no Actions secrets, so `oracle` is skipped for it in the same way.
- The first commit is not from a PR: it was pushed straight to `main`, before the ruleset existed.

## How changes are checked

A second agent checks each PR and the CI job `verdict` reads its review file ([docs/verify-agent.md](docs/verify-agent.md)). `verdict` is a required check in the `main` ruleset, so a PR cannot merge without it: see [Verify cycle](AGENTS.md#verify-cycle). The QA agent is not built yet. How a Dependabot PR gets a `verdict` is not decided; the owner reviews those.

## Prior art

Other people have ported or run Nibbles. The README of each was read on 2027-01-01; their code was not.

| Project | What it is | How this one differs |
|---|---|---|
| [Tinclon/QBasic-Nibbles](https://github.com/Tinclon/QBasic-Nibbles) | The author's own changed QBasic version, ported to JavaScript; keeps the original source for reference | A port of Microsoft's game, checked against real QBasic |
| [lostways/BitesJs](https://github.com/lostways/BitesJs) | JavaScript clone on CraftyJS that keeps the look and feel | Same, checked cell by cell |
| [rogerthomas84/JS-Nibbles](https://github.com/rogerthomas84/JS-Nibbles) | A basic JavaScript version with 4 levels | Same, all original levels |
| [kimtg/NibblesSharp](https://github.com/kimtg/NibblesSharp) | C# terminal recreation; says "authentic, faithful" and "mathematically identical" levels; 35 unit tests; adds an AI player and high scores | The README names no run against real QBasic; this project compares every tick with it. No added features |
| [mesutakcan/Nibbles-Deluxe](https://github.com/mesutakcan/Nibbles-Deluxe) | A new, extended game in QuickBASIC 4.5 and QB64-PE with 25 levels, mines, doors and more | That is a different game; this is the original |
| [jfrelat-lab/sysclone](https://github.com/jfrelat-lab/sysclone) | A JavaScript QBasic and Pascal interpreter that runs `nibbles.bas` in the browser; its README claims "absolute fidelity" and checks with test vectors validated in DOSBox | It runs the original source in its own interpreter; this project is a hand-written port whose output is compared with the real QBasic |
| [jichu4n/qbjc](https://github.com/jichu4n/qbjc) | A QBasic to JavaScript compiler; runs `NIBBLES.BAS` in text mode; no graphics or audio | A compiler, not a port of one game; no sound |

None of these READMEs says it compares frames or cells of a Nibbles run with real QBasic. That is a statement about
READMEs only. Their code and tests were not opened, and [sysclone](https://github.com/jfrelat-lab/sysclone)'s test vectors may cover parts of it.

Also in this repo's family: [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), the same method
applied to `GORILLA.BAS`. This repo reuses its DOS tools and its CI shape.

## Run it

Needs the Node version in `.nvmrc`.

```sh
npm ci
npm run dev        # http://127.0.0.1:5173/ (a blank 640x350 text screen for now)
```

## Test it

```sh
npm ci
npm test                  # unit and tool tests
npm run check             # typecheck, lint, tests
npm run build && npx playwright install chromium firefox webkit && npm run test:browser   # three engines
scripts/publish-gate-check.sh
```

## What is in the repo

| Path | What |
|---|---|
| `src/` | The page and, later, the simulation (`src/sim`) and the drawing (`src/render`) |
| `e2e/` | Browser tests (Playwright) |
| `oracle/` | Tools that run the real game in DOSBox-X. Self-contained, with [its own README](oracle/README.md) |
| `docs/dos/` | The DOSBox-X profile and why each key is set |
| `docs/decisions/` | Decision records 0001 to 0020 |
| `docs/source-notes.md` | Facts about `NIBBLES.BAS` with line numbers, each checked ([source notes](docs/source-notes.md)) |
| `docs/agents/`, `AGENTS.md` | Rules for AI agents working here |
| `tools/` | Node tools and guard tests (Microsoft-file check, fixture guard, determinism lint) |
| `.github/` | Workflows, issue and PR templates, Dependabot config |
| `reviews/` | One review file per PR |
| `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md` | Licence, how to report a problem, how to contribute, what changed |
| `docs/how-it-was-built.md` | Who decided what, which agents did what, what is not verified |
| `scripts/` | The publish-gate check and the pre-push hook (the hook runs on a local `git push` only; CI runs the check on every PR) |
| `NOTICE` | Credits and the Microsoft-file notice |

## Microsoft's files

`NIBBLES.BAS` and `QBASIC.EXE` belong to Microsoft. They are not in this repository and never will be: they are
gitignored, and `tools/microsoft-files.test.ts` fails if a copy is tracked. CI reads them from a private bucket ([ADR 0018](docs/decisions/0018-real-oracle-in-ci-from-s3.md), [SECURITY.md](SECURITY.md)); the risk is stated there. See [NOTICE](NOTICE).

## Licence

MIT for the code in this repository ([LICENSE](LICENSE)). It does not cover Microsoft's files or the material in
[NOTICE](NOTICE).
