# 0004. Tick model

- Status: accepted
- Date: 2026-12-31

## Context

The original paces itself with an empty delay loop, so its speed depends on the machine and varies up to 2x between runs. A compare that depends on time would be flaky.

## Decision

The game is a function of (settings, key script, RND state) per tick. The oracle patch replaces the delay loop with "dump, then step". The port maps ticks to wall time only in the UI layer. Ticks are compared, never wall time: the original's speed varies up to 2x per run, so the UI uses a fixed loop count from the formula `speed0/2000 s` as a target only. The oracle patch replaces the calibration (source l.217-220) with a constant; one unpatched smoke run stays.

## Consequences

- Good: Ticks are compared, never time, so the check does not flake on host speed.
- Bad: Wall-clock speed is not checked. The patched delay loop means the oracle runs a changed copy of the source, with one unpatched smoke run as a guard.
