import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// tools/check-fixture-change.mjs reads the changed file names of a PR on stdin and fails when a
// parity-gate fixture or gate test changed, unless the PR has the `fixture-change` label.
function run(files: string[], label?: string) {
  const env = { ...process.env, FIXTURE_CHANGE_LABEL: label ?? '' };
  const r = spawnSync(process.execPath, ['tools/check-fixture-change.mjs'], { input: files.join('\n'), env, encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

const protectedFiles = [
  'fixtures/cells/level1.hashes',
  'oracle/fixtures/probe.hashes',
  'src/sim/__fixtures__/rnd.txt',
  'src/sim/cells-gate.test.ts',
  'e2e/pixels-gate.test.ts',
];

describe('check-fixture-change', () => {
  it.each(protectedFiles)('fails when %s changes without the label', (file) => {
    const r = run(['README.md', file]);
    expect(r.status).toBe(1);
    expect(r.out).toContain(file);
    expect(r.out).toContain('fixture-change');
  });

  it('passes with the label and names the files', () => {
    const r = run(protectedFiles, 'true');
    expect(r.status).toBe(0);
    expect(r.out).toContain(protectedFiles[0]);
  });

  it('passes when no gate file changed', () => {
    expect(run(['README.md', 'src/sim/rng.ts', '']).status).toBe(0);
  });

  it('handles Windows line endings', () => {
    expect(run(['fixtures/a.txt\r']).status).toBe(1);
  });
});
