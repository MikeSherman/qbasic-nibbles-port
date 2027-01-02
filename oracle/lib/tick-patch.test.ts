import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { calibrationProbe, hangProgram, smokeRun, tickStill } from './tick-patch.mjs';

// The patches name the line and the text they expect there (ADR 0009) and stop on anything else.
// The real source is the owner's file and is never in git, so the tests on it are skipped in a clean clone.
const real = existsSync('NIBBLES.BAS') ? readFileSync('NIBBLES.BAS').toString('latin1').split(/\r?\n/) : undefined;

describe('patches refuse a source that is not the expected one', () => {
  const other = Array.from({ length: 721 }, () => 'REM other');
  it('tickStill', () => expect(() => tickStill(other, {})).toThrow(/expected/));
  it('calibrationProbe', () => expect(() => calibrationProbe(other)).toThrow(/expected/));
  it('smokeRun', () => expect(() => smokeRun(other)).toThrow(/expected/));
});

describe.skipIf(!real)('on the real source', () => {
  const lines = () => [...(real as string[])];
  const changed = (out: Buffer) => out.toString('latin1').split('\r\n');

  it('tickStill removes the clock read, the seed clock and the delay loop, and holds the tick', () => {
    const out = changed(tickStill(lines(), { ticks: 24, holdFrames: 8, keys: { 6: 'UP' } }));
    const text = out.join('\n');
    expect(text).not.toMatch(/RANDOMIZE TIMER/);
    expect(text).not.toMatch(/FOR a# = 1 TO curSpeed/i);
    expect(text).toMatch(/WAIT &H3DA, 8/);
    expect(text).toMatch(/DONE\.TXT/);
    expect(text).not.toMatch(/^\s*GetInputs /m);
    expect(text).not.toMatch(/WHILE INKEY\$ <> " "/);
    expect(out.filter((l) => /^\s*PLAY\s/i.test(l))).toEqual([]);
  });

  it('tickStill seeds the random numbers with the given seed', () => {
    expect(changed(tickStill(lines(), { seed: 7 })).join('\n')).toMatch(/^\s*RANDOMIZE 7\s*$/m);
  });

  it('tickStill leaves every other line as it was', () => {
    const before = lines();
    const after = changed(tickStill(lines(), { ticks: 24, holdFrames: 8, keys: {} }));
    const kept = before.filter((l) => after.includes(l));
    expect(before.length - kept.length).toBeLessThanOrEqual(12);
  });

  it('calibrationProbe keeps the calibration and reports the error number', () => {
    const text = changed(calibrationProbe(lines())).join('\n');
    expect(text).toMatch(/startTime# = TIMER/);
    expect(text).toMatch(/ON ERROR GOTO/i);
    expect(text).toMatch(/CAL\.TXT/);
  });

  it('calibrationProbe types the menu answers into the BIOS key buffer, not through the emulator', () => {
    const text = changed(calibrationProbe(lines())).join('\n');
    expect(text).toMatch(/POKE &H1C, &H30/); // tail after 9 keys: &H1E + 2 * 9
    expect(text).toMatch(/^\s*GetInputs /m); // the real menus still run
    expect(text).not.toMatch(/^\s*Intro\s*$/m); // its key wait would eat the buffer
  });

  it('calibrationProbe with typed keys keeps the intro and the empty key buffer', () => {
    const text = changed(calibrationProbe(lines(), { typed: true })).join('\n');
    expect(text).toMatch(/^\s*Intro\s*$/m);
    expect(text).not.toMatch(/POKE &H1C/);
  });

  it('tickStill with dump appends the text screen and cursor at every tick and at the level screen, and without dump writes none', () => {
    const on = changed(tickStill(lines(), { dump: true })).join('\n');
    expect(on.match(/OPEN "DUMP\.BIN" FOR BINARY/g)).toHaveLength(2); // the tick read and the "Push Space" wait
    expect(on).toMatch(/DEF SEG = &HB800/);
    expect(on).toMatch(/PEEK\(&H51\)/); // cursor row
    expect(changed(tickStill(lines())).join('\n')).not.toMatch(/DUMP\.BIN/);
  });

  it('smokeRun keeps the calibration, the delay loop, the clock seed and the PLAY lines', () => {
    const before = lines();
    const text = changed(smokeRun(lines())).join('\n');
    expect(text).toMatch(/RANDOMIZE TIMER/);
    expect(text).toMatch(/FOR a# = 1 TO curSpeed/i);
    expect(text).toMatch(/startTime# = TIMER/);
    expect(text).toMatch(/POKE &H1C, &H30/); // menu answers from the BIOS key buffer
    expect(text).toMatch(/DUMP\.BIN/);
    expect(changed(smokeRun(lines())).filter((l) => /^\s*PLAY\s/i.test(l))).toHaveLength(before.filter((l) => /^\s*PLAY\s/i.test(l)).length);
  });
});

it('hangProgram never ends', () => expect(hangProgram().toString('latin1')).toBe('WHILE -1: WEND\r\n'));
