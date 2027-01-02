// The text-mode dump the patched game writes once per tick (DUMP.BIN): the 80x25 screen at B800:0000 and the cursor.
// One record is 4004 bytes: 2000 (character, attribute) pairs, then cursor row and column (0-based, from the BIOS data
// area 0040:0050) and the cursor shape start and end lines (0040:0060, 0061). ADR 0003 compares these cells.
import { createHash } from 'node:crypto';

export const RECORD_BYTES = 4004;

/** @param {Buffer} buf @returns {{cells: {ch: number, attr: number}[], cursor: {row: number, col: number, start: number, end: number}}[]} */
export function parseDump(buf) {
  if (buf.length % RECORD_BYTES !== 0) throw new Error(`dump of ${buf.length} bytes is not a whole number of ${RECORD_BYTES}-byte records`);
  const recs = [];
  for (let o = 0; o < buf.length; o += RECORD_BYTES) {
    const cells = Array.from({ length: 2000 }, (_, i) => ({ ch: buf[o + 2 * i], attr: buf[o + 2 * i + 1] }));
    recs.push({ cells, cursor: { row: buf[o + 4000], col: buf[o + 4001], start: buf[o + 4002], end: buf[o + 4003] } });
  }
  return recs;
}

/** sha256 of each record's cells and cursor. Two runs are equal when these lists are equal. */
export function dumpHashes(recs) {
  return recs.map((r) => {
    const b = Buffer.alloc(RECORD_BYTES);
    r.cells.forEach((c, i) => { b[2 * i] = c.ch; b[2 * i + 1] = c.attr; });
    [r.cursor.row, r.cursor.col, r.cursor.start, r.cursor.end].forEach((v, k) => { b[4000 + k] = v; });
    return createHash('sha256').update(b).digest('hex');
  });
}

/** The characters as 25 lines (codes below 32 become a space), then a cursor line. For reading, not for comparing. */
export function renderText(rec) {
  const lines = [];
  for (let r = 0; r < 25; r++) {
    lines.push(rec.cells.slice(r * 80, r * 80 + 80).map((c) => (c.ch >= 32 && c.ch < 127 ? String.fromCharCode(c.ch) : c.ch === 0 ? ' ' : '?')).join(''));
  }
  const c = rec.cursor;
  lines.push(`cursor row ${c.row} col ${c.col} shape ${c.start}-${c.end}`);
  return lines.join('\n');
}
