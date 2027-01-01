# 0003. Compare text cells; check pixels on about 12 frames

- Status: accepted
- Date: 2026-12-31

## Context

The game is a text screen. Comparing the 4,000 bytes of text memory is exact and cheap. Pixels cost more and are only needed to prove the look.

## Decision

Oracle dumps B800 text memory (char + attribute) and the cursor position each tick; cursor blink is skipped. Port renders from the same cell model; glyphs come from a font table made from real QBasic output. Cells are the required bar on every tick. Pixels: about 12 named frames (intro, settings, level 1 start, a number eaten, two players, snake over wall, negative score, death, Game Over, play again, first sparkle frame, one mono frame) are 0 px different from the real DOSBox-X frame on the built page in Chromium, Firefox and WebKit. The pixel reference is real DOSBox-X output, never a render of the port's own font. The frame list is the fixture index.

## Consequences

Amended 2027-01-01, before the first release, in the owner's review of the plan: the compare also checks the cursor position and skips its blink (option C).

- Good: cells are exact and cheap, and pixels are proven only where they matter.
- Bad: pixel parity on other ticks is not claimed, and the text compare does not cover the blink phase.
