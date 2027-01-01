# 0006. Machine type and font

- Status: accepted
- Date: 2026-12-31

## Context

Text is drawn with a font that real QBasic takes from the EGA ROM. The port needs the same glyphs without a third-party font file.

## Decision

EGA 8x14 text font, as in gorillas. DOSBox-X runs an EGA machine. Font table and palette both come from real QBasic output in DOSBox-X (its palette, not a monitor's), no third-party font file.

## Consequences

See the decision text for the limits.
