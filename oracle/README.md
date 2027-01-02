# oracle

Tools that run the real game (QBasic 1.1 in DOSBox-X) and turn its output into fixtures. This folder does not
depend on any other project and has no game rules in it, so it can be reused for another QBasic program.

| Path | What |
|---|---|
| `lib/bas-patch.mjs` | Patches a BASIC source line by line. Each edit names the line number and the text expected there, and stops on any other content. Copied from [qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port) (ADR 0012) |
| `lib/bas-patch.test.ts` | Tests for it |
| `Dockerfile` | The image of the `oracle` job: Debian by digest, DOSBox-X by sha256, a virtual display. Built in the job, not pushed |
| `run-probe.sh` | Runs the probe program in real QBasic under DOSBox-X and checks the marker it writes |
| `probe/hello.bas.txt` | The probe program. Named `.txt` because a `.bas` file may not be tracked; the script copies it to `HELLO.BAS` |
| `files.sha256` | sha256 of the two Microsoft files. The job checks the download against it |
| `lib/tick-patch.mjs` | Two patched copies of the source: `tickStill` (fixed seed and menu answers, no delay loop, each tick held for a number of video frames) and `calibrationProbe` (the speed calibration as it is, its error number written to a file). Tests: `lib/tick-patch.test.ts` |
| `lib/stable-frames.mjs` | Reads `ffmpeg -f framemd5` output and finds the runs of equal frames. Tests: `lib/stable-frames.test.ts` |
| `run-oracle.mjs` | The oracle tool: runs a named scenario, the smoke run or the kill test, and writes the text screen and cursor of every tick. Commands below |
| `lib/dosbox-run.mjs` | One DOSBox-X run on this host or in the image, with the kill inside the container and a cap of 2 crashes per batch |
| `lib/text-dump.mjs` | Reads `DUMP.BIN`: one 4004-byte record per tick, 2000 (character, attribute) pairs, then cursor row, column, shape start and end. Tests: `lib/text-dump.test.ts` |
| `lib/scenarios.mjs` | The scenario names and their key scripts. #20 and #21 use these names. Tests: `lib/scenarios.test.ts` |
| `run-spike.mjs` | Runs either copy in DOSBox-X, on this host or in the oracle image (`--docker`), and prints hashes and counts only |

How the files reach CI is in [docs/oracle-ci.md](../docs/oracle-ci.md). The tick-still check and the conf probe are below. The full runner, the key script, the B800 text dump and the fixtures come in later
build items (B3, [#6](https://github.com/MikeSherman/qbasic-nibbles-port/issues/6)). They need the owner's copies of the Microsoft source and `QBASIC.EXE`, which are never committed
([ADR 0009](../docs/decisions/0009-source-and-assets.md)). The DOSBox-X profile is `../docs/dos/dosbox-x.nibbles.conf`.

## Can DOSBox-X hold a tick still?

Yes. The pixel check of [ADR 0003](../docs/decisions/0003-compare-text-cells-check-pixels-on-about-12-fram.md) can use real DOSBox-X frames, and the fallback (pixels drawn from the B800 dump through the ROM font) is not needed.

How: the `tickStill` copy waits for 8 vertical retraces (`WAIT &H3DA`) at the once-per-tick key read (source line 469) and at the "Push Space" wait (line 644). It needs no key from the host. DOSBox-X records the run with `dx-capture /V`. Each held tick is then a run of equal frames in the video. `ffmpeg -f framemd5` hashes the decoded pixels of each frame (the capture codec, ZMBV, is lossless).

Result on 2027-01-02, 24 ticks, seed 1, two turns, 51 held frames per run (the level screen, 25 ticks, then the cursor blink after the program ends):

| Host | DOSBox-X | Runs | Time per run | Held-frame hashes |
|---|---|---|---|---|
| Oracle image (`linux/amd64`, emulated on an arm64 Mac) | 2025.02.01 (Debian) | 3 | 11.0 s | equal in all 3 |
| macOS arm64 | 2026.12.01 (Homebrew) | 3 | 9.1 s | equal in all 3 |
| macOS against the image | | 3 against 3 | | all 51 hashes equal; one hold is 8 frames on macOS and 7 in the image |
| Negative control: seed 2, macOS | 2026.12.01 | 1 | 9.2 s | 47 of 51 differ from seed 1 |

So a frame made on either host matches the other for this run. The CI job runs the image on an amd64 runner, not under emulation; that case is not measured here.

What to know:

- The DOS prompt line printed by `mount` holds the host path, so the runner mounts with `> NUL` and clears the screen before the game starts.
- `ffmpeg -f framemd5` also hashes the audio stream. The runner passes `-an` and the parser keeps stream 0 only.
- The hold length in frames may differ by one between hosts. Compare the hashes of the held frames, not their lengths.
- `xvfb-run` hangs when it is PID 1 in a container, so `docker run` needs `--init`. The `oracle` job runs it from a script, so it is not PID 1 there.
- Some runs in the image hang past DOSBox-X's own time limit. Killing the `docker` client leaves the container running: 11 were left during the conf probe and may have slowed the later runs. The runner now puts the time limit inside the container (`timeout -s KILL`).

## DOSBox-X AUTOTYPE crashes on macOS

DOSBox-X 2026.12.01 on macOS crashed at exit in every run that used `AUTOTYPE`: 18 crash reports on 2027-01-02, all `EXC_BAD_ACCESS` (`SIGSEGV`) in the thread `Typer::Callback()`, the AUTOTYPE thread. Each one opened a macOS crash dialog. The result file was written before the crash. The same keys in the image (DOSBox-X 2025.02.01) gave exit 0 with no crash. Runs without `AUTOTYPE` did not crash on either host.

So on macOS, keys come from the patch: `tickStill` has fixed menu answers, and `calibrationProbe` puts the answers in the BIOS key buffer. `run-spike.mjs --keys` still adds `AUTOTYPE`, for the image. The runner stops a batch after 2 emulator crashes.

Rerun (needs the owner's `NIBBLES.BAS` and `QBASIC.EXE` in the repo root, `dosbox-x`, `ffmpeg` and Docker):

```sh
docker build --platform linux/amd64 -t nibbles-oracle oracle
node oracle/run-spike.mjs tick --out /tmp/tick-linux --runs 3 --limit 120 --docker nibbles-oracle
node oracle/run-spike.mjs tick --out /tmp/tick-mac --runs 3
```

## Conf probe: the speed calibration and the cycles

Source lines 217-220 time an empty loop with `TIMER` and divide by the difference. `TIMER` steps every 55 ms, so when the loop is shorter than one step it can start and end in the same step, and the game stops with "Division by zero" (error 11). The `calibrationProbe` copy runs these lines as they are and writes `OK` or the error number to `CAL.TXT`.

The menu answers are typed with `AUTOTYPE`, as in the first probe. Typed keys arrive on the host clock, so the loop starts at a different point of the 55 ms step in each run. Result on 2027-01-02, in the oracle image (`linux/amd64`, emulated on an arm64 Mac, DOSBox-X 2025.02.01), 40 runs each, about 11 s per run:

| `cycles` | Division by zero | OK | No result |
|---|---|---|---|
| `fixed 30000` | 20 | 19 | 1 |
| `fixed 10000` | 0 | 27 | 13 |

"No result" means the menus never finished: `AUTOTYPE` lost a key and the game waited at a prompt until the time limit (78 s) or the runner's kill (180 s). So the 10000 line rests on 27 finished runs. The first probe on macOS found 17 of 40 at 30000 and 0 of 40 at 10000; this rerun agrees.

With the keys in the BIOS key buffer instead, the loop starts at the same point every run: 0 of 40 at `fixed 30000` on macOS (DOSBox-X 2026.12.01, 0.8 s per run). That does not measure the spread, so it is not a rerun of the probe. It shows that the outcome depends on when the keys arrive, not on the host.

`fixed 10000` stays. The oracle copies replace the calibration with a constant ([ADR 0004](../docs/decisions/0004-tick-model.md)), so the cycles only matter for the unpatched smoke run.

```sh
node oracle/run-spike.mjs cal --out /tmp/cal-30000 --runs 40 --cycles "fixed 30000" --limit 60 --docker nibbles-oracle --keys "enter 1 enter 9 0 enter y enter c enter"
node oracle/run-spike.mjs cal --out /tmp/cal-10000 --runs 40 --cycles "fixed 10000" --limit 60 --docker nibbles-oracle --keys "enter 1 enter 9 0 enter y enter c enter"
```

## The oracle tool: text screen and cursor per tick

`run-oracle.mjs` runs the `tickStill` copy with `dump` on. Once per tick, and once at the "Level 1, Push Space" screen, the copy appends one record to `DUMP.BIN`: the 80x25 text screen read from B800:0000 and the cursor from the BIOS data area (0040:0050 to 0061). The record layout is in `lib/text-dump.mjs`. The tool writes `cells.sha256` (one hash per record) and `screens.txt` (the characters as text, for reading) next to it. Two runs are equal when their hash lists are equal.

No `AUTOTYPE`: the menu answers and the tick keys are in the patched copy (the menu answers go through the BIOS key buffer in `smoke`). The host clock plays no part.

```sh
docker build --platform linux/amd64 -t nibbles-oracle oracle
node oracle/run-oracle.mjs list
node oracle/run-oracle.mjs scenario turn-up-left --out /tmp/o/tul --runs 3 --limit 120 --docker nibbles-oracle
node oracle/run-oracle.mjs smoke --out /tmp/o/smoke --limit 240 --docker nibbles-oracle
node oracle/run-oracle.mjs hang --out /tmp/o/hang --docker nibbles-oracle --kill 15
```

- `scenario NAME` runs the named key script N times and checks that all runs give the same record hashes. Exit 0 when they do.
- `smoke` runs the game with its own calibration (lines 217-220), delay loop and clock seed, at cycles `fixed 10000`. Only the intro, the menu answers, the "Push Space" wait and the exit are patched. It passes when the game reaches the playfield and dumps the screens.
- `hang` runs a program that never ends with DOSBox-X's own limit set far away, so only the `timeout -s KILL` inside the container can stop it. It passes when the run ends at the kill time, with exit 137 and no container left over.
- Every `docker run` uses `--init` and a container name. After the run the tool checks that no container of that name is left, and removes it if one is.
- A batch stops after 2 emulator crashes.
