// Patches of a COPY of NIBBLES.BAS for the oracle runs of B3 part 1 (the tick-still spike and the conf probe).
// Each edit names the line and the text it expects there (ADR 0009), through BasPatch, and stops on anything else.
// The output is the patched source as CRLF bytes. It is written to a scratch folder, never into git.
import { BasPatch } from './bas-patch.mjs';

/** Arrow-key codes of player 1: CHR$(0) followed by one letter. */
const ARROW = { UP: 'H', DOWN: 'P', LEFT: 'K', RIGHT: 'M' };

/**
 * A copy that runs the same game every time and holds every gameplay tick still:
 * - line 87 seeds the random numbers with `seed` instead of the clock;
 * - lines 217-220 (speed calibration, a timed empty loop) get a constant divisor, so the run does not depend on cycles;
 * - line 466 (the delay loop) is removed; instead, line 469 (once per tick) reads the scripted key for this tick and then
 *   waits `holdFrames` vertical retraces, so the screen stays unchanged for that many video frames;
 * - lines 89-90 (intro and the menus) become fixed answers: 1 player, skill 90, speed-up Y, colour; line 644 (the
 *   wait for Space at "Level 1, Push Space") holds the frame the same way. No key from the host is needed;
 * - after `ticks` ticks it writes DONE.TXT and leaves.
 * @param {string[]} lines source lines
 * @param {{ticks?: number, holdFrames?: number, keys?: Record<number, keyof typeof ARROW>, seed?: number}} opt keys: tick number -> arrow
 */
export function tickStill(lines, { ticks = 24, holdFrames = 8, keys = {}, seed = 1 } = {}) {
  const p = new BasPatch(lines);
  p.expect(85, 'DIM SHARED curLevel*');
  p.expect(87, 'RANDOMIZE TIMER');
  p.expect(220, 'speed = speed * .* / (stopTime# - startTime#)');
  p.expect(466, 'FOR a# = * TO curSpeed:* NEXT a#');
  p.expect(469, 'kbd$ = INKEY$');
  p.expect(644, 'WHILE INKEY$ <> " ": WEND');
  p.expect(89, 'Intro');
  p.expect(90, 'GetInputs NumPlayers, speed, diff$, monitor$');
  const hold = `FOR oraI = 1 TO ${Number(holdFrames)}: WAIT &H3DA, 8: WAIT &H3DA, 8, 8: NEXT oraI`;
  p.replace(644, 'WHILE INKEY$ <> " ": WEND', [`    ${hold}`]);
  const keyLines = Object.entries(keys).map(
    ([tick, k]) => `            IF oraTick = ${Number(tick)} THEN kbd$ = CHR$(0) + "${ARROW[/** @type {keyof typeof ARROW} */ (k)]}"`,
  );
  // bottom first, so the line numbers above stay true
  p.replace(469, 'kbd$ = INKEY$', [
    '            kbd$ = ""',
    '            oraTick = oraTick + 1',
    ...keyLines,
    `            ${hold}`,
    `            IF oraTick > ${Number(ticks)} THEN`,
    '                OPEN "DONE.TXT" FOR OUTPUT AS #9: PRINT #9, "tick-still done": CLOSE #9',
    '                SYSTEM',
    '            END IF',
  ]);
  p.replace(466, 'FOR a# = * TO curSpeed:* NEXT a#', ["            ' (delay loop removed: the tick is held by the WAIT below)"]);
  p.replace(220, 'speed = speed * .* / (stopTime# - startTime#)', ['    speed = speed * .5 / .1']);
  p.replace(90, 'GetInputs NumPlayers, speed, diff$, monitor$', [
    `    NumPlayers = 1: speed = 90: diff$ = "Y": monitor$ = "C"`,
  ]);
  p.replace(89, 'Intro', ["    ' (Intro removed: no key wait)"]);
  p.replace(87, 'RANDOMIZE TIMER', [`    RANDOMIZE ${Number(seed)}`]);
  p.removePlay(); // PLAY blocks on the host clock; its string is checked by another test (ADR 0008)
  p.after(85, 'DIM SHARED curLevel*', ['DIM SHARED oraTick, oraI']);
  return p.render();
}

/** ASCII and scan code of the keys the menus need. */
const KEY = { 1: [0x31, 0x02], 9: [0x39, 0x0a], 0: [0x30, 0x0b], y: [0x79, 0x15], c: [0x63, 0x2e], '\r': [0x0d, 0x1c] };

/**
 * BASIC lines that put the keys in the BIOS key buffer (0040:001E, head at 001A, tail at 001C), so QBasic reads them
 * as typed keys. At most 15 keys fit.
 * @param {string} keys
 */
function biosKeys(keys) {
  if (keys.length > 15) throw new Error('the BIOS key buffer holds 15 keys');
  const pokes = [...keys].map((k, i) => {
    const code = KEY[/** @type {keyof typeof KEY} */ (k)];
    if (!code) throw new Error(`no key code for '${k}'`);
    return `    POKE &H${(0x1e + 2 * i).toString(16).toUpperCase()}, ${code[0]}: POKE &H${(0x1f + 2 * i).toString(16).toUpperCase()}, ${code[1]}`;
  });
  const tail = (0x1e + 2 * keys.length).toString(16).toUpperCase();
  return ['    DEF SEG = &H40', ...pokes, `    POKE &H1A, &H1E: POKE &H1B, 0: POKE &H1C, &H${tail}: POKE &H1D, 0`, '    DEF SEG'];
}

/**
 * A copy for the conf probe: the calibration runs as it is in the game (lines 217-220). When it divides by zero, the
 * error number goes to CAL.TXT; when it passes, CAL.TXT says OK. Either way the program then ends.
 * The menus run as they are. Their answers (1 player, skill 90, speed-up Y, colour) are put in the BIOS key buffer
 * before them, and the intro (line 89) is removed, since its key wait would empty that buffer. DOSBox-X AUTOTYPE is
 * not used: on DOSBox-X 2026.12.01 (macOS) its thread crashes the emulator at exit, every run.
 * With `typed`, the intro and the menus are left as they are, for keys typed by DOSBox-X AUTOTYPE. Those keys arrive
 * on the host clock, so the calibration starts at a different point of the 55 ms TIMER tick in each run. With the key
 * buffer it starts at the same point every run.
 * @param {string[]} lines source lines
 * @param {{typed?: boolean}} [opt]
 */
export function calibrationProbe(lines, { typed = false } = {}) {
  const p = new BasPatch(lines);
  p.expect(87, 'RANDOMIZE TIMER');
  p.expect(89, 'Intro');
  p.expect(220, 'speed = speed * .* / (stopTime# - startTime#)');
  p.after(220, 'speed = speed * .* / (stopTime# - startTime#)', [
    '    OPEN "CAL.TXT" FOR OUTPUT AS #9: PRINT #9, "OK": CLOSE #9',
    '    SYSTEM',
  ]);
  if (!typed) p.replace(89, 'Intro', ["    ' (Intro removed: its key wait would empty the key buffer)", ...biosKeys('1\r90\ry\rc\r')]);
  p.after(87, 'RANDOMIZE TIMER', [
    '    ON ERROR GOTO oraErr',
    '    GOTO oraGo',
    'oraErr:',
    '    OPEN "CAL.TXT" FOR OUTPUT AS #9: PRINT #9, "ERR"; ERR: CLOSE #9',
    '    SYSTEM',
    'oraGo:',
  ]);
  return p.render();
}
