# oracle

Tools that run the real game (QBasic 1.1 in DOSBox-X) and turn its output into fixtures. This folder does not
depend on any other project and has no game rules in it, so it can be reused for another QBasic program.

| Path | What |
|---|---|
| `lib/bas-patch.mjs` | Patches a BASIC source line by line. Each edit names the line number and the text expected there, and stops on any other content. Copied from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) (ADR 0012) |
| `lib/bas-patch.test.ts` | Tests for it |

The DOSBox-X runner, the patch scripts for the tick-step copy, the B800 text dump and the fixtures come in later
build items (B3, [#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)). They need the owner's copies of the Microsoft source and `QBASIC.EXE`, which are never committed
([ADR 0009](../docs/decisions/0009-source-and-assets.md)). The DOSBox-X profile is `../docs/dos/dosbox-x.nibbles.conf`.
