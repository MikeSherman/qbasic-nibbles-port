// The Microsoft files (the game source and the QBasic executable) must never be committed (ADR 0009).
// findProblems() takes the tracked files and returns what looks like a copy of them. Tested by
// tools/microsoft-files.test.ts, which also runs it on the real tracked tree.
// shortcut: a rename plus a re-encode of the source would slip past the content check; the path,
// the DOS executable header and the source's own declaration lines are what it looks for.
const namePattern = /(^|\/)(nibbles\.bas|qbasic\.exe)$/i;
const extPattern = /\.(bas|exe|com|qlb)$/i;

/** @param {{ path: string, bytes: Uint8Array }[]} files @returns {string[]} */
export function findProblems(files) {
  const problems = [];
  for (const { path, bytes } of files) {
    if (namePattern.test(path) || extPattern.test(path)) problems.push(`${path}: a Microsoft file name or a DOS/BASIC file type`);
    if (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) problems.push(`${path}: starts with the DOS executable header MZ`);
    // a text file holding several lines of the game's own SUB declarations is a pasted copy of the source
    const text = Buffer.from(bytes).toString('latin1');
    const declares = text.match(/^\s*DECLARE\s+(SUB|FUNCTION)\s/gim) ?? [];
    if (declares.length >= 3) problems.push(`${path}: ${declares.length} DECLARE SUB/FUNCTION lines, as in a BASIC source file`);
  }
  return problems;
}
