import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// GitHub reports a skipped job as Success, and a skipped required check does not block a merge
// (https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/using-conditions-to-control-job-execution).
// A doc must not say the opposite about the `oracle` job of a fork PR.
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter((f) => /\.(md|yml)$/.test(f) && !f.startsWith('node_modules/') && !f.startsWith('reviews/'));

describe('what the docs say about a skipped oracle', () => {
  it.each(files)('%s does not call a skipped check not passed', (file) => {
    const text = readFileSync(file, 'utf8').replace(/\s+/g, ' ');
    expect(text).not.toMatch(/skipped[^.]{0,40}(counts|counted) as not passed/i);
    expect(text).not.toMatch(/counts as not passed until a maintainer reruns/i);
    // the job runs for a PR from this repository that Dependabot did not open, not for every PR
    expect(text).not.toMatch(/oracle runs on every PR|every PR runs it|every PR can run against the real QBasic/i);
  });

  it('a secret is set from the prompt, not from --body (the value would stay in the shell history)', () => {
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/gh secret set[^\n]*--body/);
    }
  });
});
