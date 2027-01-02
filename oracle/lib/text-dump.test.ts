import { describe, expect, it } from 'vitest';
import { RECORD_BYTES, dumpHashes, parseDump, renderText } from './text-dump.mjs';

/** One record as the patched game writes it: 80x25 (char, attribute) pairs, then cursor row, column, shape start, end. */
function record(fill: (i: number) => [number, number], cursor = [3, 7, 6, 7]): Buffer {
  const b = Buffer.alloc(RECORD_BYTES);
  for (let i = 0; i < 2000; i++) {
    const [c, a] = fill(i);
    b[2 * i] = c;
    b[2 * i + 1] = a;
  }
  cursor.forEach((v, k) => (b[4000 + k] = v));
  return b;
}
const blank = () => record(() => [0x20, 0x07]);

describe('parseDump', () => {
  it('splits a dump into records with cells and cursor', () => {
    const recs = parseDump(Buffer.concat([blank(), record((i) => [65 + (i % 26), 0x1f], [24, 79, 0, 0])]));
    expect(recs).toHaveLength(2);
    expect(recs[1]!.cursor).toEqual({ row: 24, col: 79, start: 0, end: 0 });
    expect(recs[1]!.cells[0]).toEqual({ ch: 65, attr: 0x1f });
    expect(recs[1]!.cells).toHaveLength(2000);
  });
  it('refuses a dump cut in the middle of a record', () => {
    expect(() => parseDump(Buffer.concat([blank(), Buffer.alloc(10)]))).toThrow(/record/);
  });
  it('an empty dump has no records', () => expect(parseDump(Buffer.alloc(0))).toEqual([]));
});

describe('dumpHashes', () => {
  it('equal records hash equal; a changed attribute or cursor changes the hash', () => {
    const base = dumpHashes(parseDump(blank()))[0];
    expect(dumpHashes(parseDump(blank()))[0]).toBe(base);
    expect(dumpHashes(parseDump(record((i) => (i === 5 ? [0x20, 0x17] : [0x20, 0x07]))))[0]).not.toBe(base);
    expect(dumpHashes(parseDump(record(() => [0x20, 0x07], [3, 8, 6, 7])))[0]).not.toBe(base);
  });
});

describe('renderText', () => {
  it('gives 25 lines of 80 characters and the cursor', () => {
    const t = renderText(parseDump(blank())[0]).split('\n');
    expect(t).toHaveLength(26);
    expect(t[0]).toHaveLength(80);
    expect(t[25]).toBe('cursor row 3 col 7 shape 6-7');
  });
});
