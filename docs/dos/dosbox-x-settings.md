# DOSBox-X settings for the oracle

`dosbox-x.nibbles.conf` is the profile the oracle runs with. It was started from the pinned profile of
[qbasic-gorillas-port](https://github.com/MikeSherman/qbasic-gorillas-port), where the same keys gave the same frame
hashes on DOSBox-X 2026.10.01 (Windows) and 2026.12.01 (macOS).

| Key | Value | Why |
|---|---|---|
| `[sdl] output` | `surface` | `ttf` draws text with a host font, not the EGA ROM glyphs. |
| `[dosbox] machine` | `ega` | The text font and the palette come from an EGA machine (ADR 0006). |
| `[render] scaler`, `aspect`, `frameskip` | `none`, `false`, `0` | A capture equals the emulated frame. |
| `[cpu] core`, `cputype` | `normal`, `486` | `auto` can switch to a core with other timing. |
| `[cpu] cycles` | `fixed 10000` | The game paces itself with an empty delay loop, so the cycle count sets its speed (ADR 0004). The other project used 30000. |
| `[cpu] fpu` | `true` | Default, kept explicit. |
| `[midi] mpu401` | `none` | The source has PLAY strings and no SOUND call; the PC speaker carries them (ADR 0008). |
| `[sblaster] sbtype` | `none` | No sound card, so sound cannot differ between hosts. |
| `[dos] ver`, `keyboardlayout`, `country` | `6.22`, `us`, `1` | Fixed so the codepage (437) and keys do not follow the host. |

## Not decided yet

- The DOSBox-X version for CI. The latest release read on 2027-01-01 is tagged `dosbox-x-v2027.01.01-ai`. Hashes
  matched on 2025.02.01, 2026.10.01 and 2026.12.01 for two games of the other project. The CI image pins one
  version when the oracle job is built (ADR 0018).
- Nothing else. The conf probe was rerun on the pinned Linux image on 2027-01-02: the speed calibration divided by
  zero in 20 of 40 runs at `fixed 30000` and in 0 of 27 finished runs at `fixed 10000`, so `fixed 10000` stays. The
  oracle copies replace the calibration anyway ([ADR 0004](../decisions/0004-tick-model.md)). Details:
  [oracle/README.md](../../oracle/README.md#conf-probe-the-speed-calibration-and-the-cycles).
