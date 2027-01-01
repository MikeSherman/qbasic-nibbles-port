import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findProblems } from './microsoft-files.mjs';

// The fixture guard (ADR 0009): no copy of NIBBLES.BAS or QBASIC.EXE in git. The first group proves the
// check goes red on planted copies; the last runs it on every file git tracks or would add.
const enc = (s: string) => new TextEncoder().encode(s);

describe('findProblems', () => {
  it.each(['NIBBLES.BAS', 'nibbles.bas', 'sub/dir/QBASIC.EXE', 'tools/other.BAS', 'x/foo.exe'])('rejects the path %s', (path) => {
    expect(findProblems([{ path, bytes: enc('x') }])).not.toEqual([]);
  });

  it('rejects a renamed DOS executable by its MZ header', () => {
    expect(findProblems([{ path: 'docs/readme.dat', bytes: Uint8Array.from([0x4d, 0x5a, 0x90, 0x00]) }])).not.toEqual([]);
  });

  it('rejects a pasted BASIC source by its declaration lines', () => {
    const text = 'DECLARE SUB A ()\nDECLARE SUB B ()\nDECLARE FUNCTION C% ()\n';
    expect(findProblems([{ path: 'notes.txt', bytes: enc(text) }])).not.toEqual([]);
  });

  it('accepts ordinary files', () => {
    expect(findProblems([{ path: 'src/main.ts', bytes: enc('export const a = 1;\n') }, { path: 'README.md', bytes: enc('DECLARE SUB A ()\n') }])).toEqual([]);
  });
});

describe('the tracked tree', () => {
  it('holds no copy of the Microsoft files', () => {
    // tracked files plus untracked files that are not ignored: what `git add` would stage
    const out = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' });
    const files = out
      .split('\0')
      .filter(Boolean)
      .map((path) => ({ path, bytes: readFileSync(path) }));
    expect(files.length).toBeGreaterThan(10);
    expect(findProblems(files)).toEqual([]);
  });

  it('gitignores both files by name', () => {
    const ignore = readFileSync('.gitignore', 'utf8').split('\n');
    expect(ignore).toContain('NIBBLES.BAS');
    expect(ignore).toContain('QBASIC.EXE');
  });
});
