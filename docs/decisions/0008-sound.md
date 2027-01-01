# 0008. Sound

- Status: accepted
- Date: 2026-12-31

## Context

The source plays tunes with PLAY and has no SOUND call. A speaker waveform cannot be compared in CI, the strings and the ticks they fire on can.

## Decision

PLAY through Web Audio (the source has four PLAY strings and no SOUND call). On every PR: each PLAY string and the tick it fires on match the original, plus a parser test for pitch and length. Inside the `oracle` job: a DX-CAPTURE recording compare within a tolerance set from repeated runs. If the recording compare is flaky after B7, only that step becomes non-blocking; the string and tick match stays required.

## Consequences

Amended 2027-01-01 (owner's review of the plan).
