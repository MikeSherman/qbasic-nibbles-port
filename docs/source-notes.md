# Source notes: NIBBLES.BAS

Facts about Microsoft's `NIBBLES.BAS` (1990), read from the owner's local copy, with line numbers. Nothing here is copied source text: each entry describes the code and says where to look ([ADR 0009](decisions/0009-source-and-assets.md)). Line numbers are for the owner's copy (721 lines, 1990 copyright header). A different copy may differ ([ADR 0019](decisions/0019-original-quirks-kept.md)).

Each fact is tagged:

- **VERIFIED**: read in the source at the lines given.
- **CORRECTED**: an earlier claim was wrong or loose, and the entry says what is true.
- **NOT IN SOURCE**: the source cannot settle it. The check that does is named.

## Facts from the build plan that were tagged ASSUMED

The tags were in the planning notes, not in the README or the decision records. No README or decision record states either fact in a form that needed a change.

| Claim | Result | Lines |
|---|---|---|
| The arena uses half-block characters for a 50-row grid inside 25 text rows | VERIFIED | 44-46, 84, 154-159, 599-633 |
| The source is about 720 lines | VERIFIED: 721 lines, the last one blank, so 720 lines of content | 1-721 |

## Size and screen

| Fact | Result | Lines |
|---|---|---|
| File length: 721 lines (`wc -l`), line 721 is empty, last code line is 720 | VERIFIED | 720-721 |
| Text mode only: the screen is set to text mode, 80 columns by 25 rows. No graphics mode | VERIFIED | 252-253 |
| Every name is an integer by default, set once near the top, so each stored result is rounded (QBasic rounds halves to even) | VERIFIED | 20 |
| The arena is an array of 50 rows by 80 columns, one entry per half-cell | VERIFIED | 84 |
| Each entry holds the real text row, a colour and a sister flag | VERIFIED | 51-55 |
| Real text row is half of the arena row plus one, rounded down, so arena rows 1-50 map to text rows 1-25 | VERIFIED | 156 |
| Sister is -1 for an even arena row and +1 for an odd one: the two halves of one text cell | VERIFIED | 157 |
| A half-cell is drawn with one of three block characters (codes 219, 220, 223), chosen by whether the two halves match and which half is set | VERIFIED | 610-631 |
| When the halves differ and the colour is above 7, the order of foreground and background swaps, because a background above 7 is not available | VERIFIED | 614-630 |
| The top-half test adds one half to the sister flag. With integer rounding, -0.5 gives 0 and 1.5 gives 2, so the port needs the same round-to-even | VERIFIED (read); rounding itself is checked by the oracle | 603 |
| `Set` and `PointIsThere` ignore row 0. One-player games park snake 2 on row 0 | VERIFIED | 439, 508, 573, 600 |
| Text is centred on column 41 minus half the text length, rounded to an integer | VERIFIED | 136 |

## Arena and play area

| Fact | Result | Lines |
|---|---|---|
| Border: arena rows 3 and 50 across all 80 columns, and columns 1 and 80 for rows 4-49. Arena rows 1-2 are outside the border and hold the score line | VERIFIED | 237-245 |
| Score line is on text row 1. Player 2 at column 1 (two-player only), player 1 at column 49 | VERIFIED | 587-593 |
| Maximum snake length constant is 1000. Body is a ring buffer of that size per player | VERIFIED | 78, 418, 531-536 |
| Growth is 4 times the number just eaten. It grows only while the length is below 970 | VERIFIED | 495-497 |
| Each player starts with 5 lives and 0 score | VERIFIED | 420-425 |
| Start length is 2, head index 1 | VERIFIED | 290-295 |

## Levels

| Fact | Result | Lines |
|---|---|---|
| Levels 1 to 9 each have their own wall layout and start positions | VERIFIED | 299-395 |
| Every level from 10 up uses one shared layout (the fallback branch of the level select). The level counter has no upper limit | VERIFIED | 396-408, 286-287 |
| Level 1 has no inner walls | VERIFIED | 300-304 |
| Start positions and directions per level: 1, 3, 5 start both snakes on row 25; 2, 4, 6-8 and 10+ start on rows 7 and 43; 9 on rows 40 and 15 | VERIFIED | 301, 310, 319, 332, 345, 361, 369, 383, 392, 406 |
| Direction codes: 1 up, 2 down, 3 left, 4 right | VERIFIED | 471-478, 486-489 |
| Eating number 9 ends the level. The next level starts after a wait for Space, and the number counter resets to 1 | VERIFIED | 500-509 |
| A death replays the same level with the same layout | VERIFIED | 562 |
| The round ends when either player has 0 lives | VERIFIED | 566 |
| Death costs 10 points | VERIFIED | 551 |
| Death test: the new head cell is not background colour, or both heads are on the same cell | VERIFIED | 519 |

## Numbers (food)

| Fact | Result | Lines |
|---|---|---|
| Numbers run 1 to 9 in order. Only one is on screen at a time | VERIFIED | 442-443, 500-501 |
| A number is placed by two `RND(1)` draws: row in 3-49 and column in 2-79, retried until both halves of the cell are background colour | VERIFIED | 452-456 |
| Eating a number adds its value to the score, and plays a tune | VERIFIED | 494, 498 |
| The number is printed in the text cell on the real row, in the colour of snake 1 | VERIFIED | 457-461 |

## Speed and timing

| Fact | Result | Lines |
|---|---|---|
| Skill is asked as 1-100 and turned into a base count of `(100 - skill) * 2 + 1` | VERIFIED | 198-201 |
| The base count is scaled once by a calibration: time a 1000-step empty loop with the clock, then multiply by one half and divide by the elapsed seconds | VERIFIED | 217-220 |
| The game delay is an empty loop of that scaled count on every tick, using the same kind of loop variable as the calibration | VERIFIED | 466 |
| So the delay is about the base count divided by 2000 seconds, as [ADR 0004](decisions/0004-tick-model.md) says | VERIFIED by working the two loops through | 217-220, 466 |
| The calibration, and so the speed, depends on `TIMER`, which ticks about every 55 ms. That is why speed varies from run to run | VERIFIED (read); the 2x size is from runs, not from the source | 217-220 |
| "Increase game speed" is a no-op. The prompt stores Y or N, and the test for a speed-up looks for a letter that the prompt can never give | VERIFIED | 206-208, 510 |
| The speed-up line would lower the count by 10 each level. It never runs, so `curSpeed` stays the calibrated value, except that it is raised to 1 if below 1 after eating | VERIFIED | 510, 513, 543 |
| One key is read per tick (`INKEY$`). Any second key waits in the buffer | VERIFIED | 469 |
| Player 1 uses the arrow keys (two-byte codes), player 2 uses W, A, S, D in either case, and P pauses. A turn straight back is ignored | VERIFIED | 471-479 |
| Pause, level and death waits loop on `INKEY$` until Space. They drain the buffer first | VERIFIED | 643-644 |

## RND

| Fact | Result | Lines |
|---|---|---|
| The generator is seeded from the clock once, at start, before the intro | VERIFIED | 87 |
| `RND(1)` is called only for number placement, two calls per try | VERIFIED | 453-454 |
| No other random draw, no other seeding. The intro, the inputs and the sparkle loop draw nothing | VERIFIED | whole file |

So [ADR 0005](decisions/0005-rnd.md) covers the only use.

## Sound

| Fact | Result | Lines |
|---|---|---|
| Four `PLAY` calls and no `SOUND` call, as [ADR 0008](decisions/0008-sound.md) says | VERIFIED | 273, 447, 494, 520 |
| Intro: before the wait for a key | VERIFIED | 273-274 |
| Start of each round, after the score is printed | VERIFIED | 446-447 |
| A number eaten, before length and score change | VERIFIED | 493-494 |
| A death, before lives change | VERIFIED | 519-520 |
| No sound on pause, level change, death pause or Game Over | VERIFIED | 479, 505-507, 555-557, 695-703 |

## Intro, input and end

| Fact | Result | Lines |
|---|---|---|
| Start order: seed, clear key locks, intro, inputs, colours, draw screen, play loop | VERIFIED | 87-96 |
| The game loops while the player answers Y to play again | VERIFIED | 94-96, 712-718 |
| Inputs: players (1 or 2), skill (1-100), speed-up (Y or N), monitor (M or C). Each repeats until valid | VERIFIED | 182-215 |
| Colours are a 6-entry table read from one of two data rows, one for mono and one for colour, in the order snake 1, snake 2, walls, background, dialog text, dialog background. Mono is white, light grey, light grey, black, white, black. Colour is yellow, light magenta, light red, blue, white, red | VERIFIED (colour numbers are at 129-130) | 116-130 |
| The sparkle loop runs on the intro screen until a key is pressed | VERIFIED | 657-685 |
| The keyboard lock flags (memory address 1047) are saved, cleared at start and restored at end. The port needs no equivalent | VERIFIED | 103-114 |
| The score print format has a literal `00` after the digits, so scores show times 100 | VERIFIED (read); the oracle frame confirms | 589, 593 |

## Checked by other means

These cannot be settled from the source text. The check that does is named.

| Claim | Check |
|---|---|
| Speed varies up to 2x between runs | Repeated DOSBox-X runs ([ADR 0004](decisions/0004-tick-model.md)) |
| Background colours 8-15 fold with `AND 7` and blink bit 0 | The oracle frame. The source reaches it at lines 616 and 624 |
| Font, palette and EGA machine | DOSBox-X output ([ADR 0006](decisions/0006-machine-type-and-font.md)) |
| Other copies of the game behave the same | Copies found ([ADR 0019](decisions/0019-original-quirks-kept.md)). This file covers one copy |
