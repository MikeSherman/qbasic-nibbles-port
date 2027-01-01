import { describe, expect, it } from 'vitest';
import { BasPatch } from './bas-patch.mjs';

// ADR 0009: a patch refuses to run on a source whose line content is not the expected one.
describe('BasPatch', () => {
  const src = () => ['CLS', 'PRINT "A"', 'END'];

  it('replaces a line whose text matches, case-insensitively, with * as the only wildcard', () => {
    const p = new BasPatch(src());
    p.replace(2, 'print "*"', ["PRINT \"B\""]);
    expect(p.line(2)).toBe('PRINT "B"');
  });

  it('stops when the line has other content', () => {
    expect(() => new BasPatch(src()).replace(2, 'PRINT "Z"', ['X'])).toThrow(/line 2 is 'PRINT "A"', expected 'PRINT "Z"'/);
  });

  it('stops when the line does not exist', () => {
    expect(() => new BasPatch(src()).expect(9, 'END')).toThrow(/line 9 is missing/);
  });

  it('writes CRLF line ends', () => {
    expect(new BasPatch(src()).render().toString('latin1')).toBe('CLS\r\nPRINT "A"\r\nEND\r\n');
  });
});
