import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// `verdict` and `oracle` are required checks in the `main` ruleset, and agent merge has started (issue 17).
// A doc must not say otherwise. The change log and the review files are history, so they are skipped.
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter(
    (f) =>
      /\.(md|yml)$/.test(f) && !f.startsWith('node_modules/') && !f.startsWith('reviews/') && f !== 'CHANGELOG.md',
  );

describe('what the docs say about required checks', () => {
  it.each(files)('%s does not say verdict or oracle is not required, or that agent merge is not live', (file) => {
    const text = readFileSync(file, 'utf8').replace(/\s+/g, ' ');
    expect(text).not.toMatch(/not (a )?required (check )?(yet|until)/i);
    expect(text).not.toMatch(/built, not required/i);
    expect(text).not.toMatch(/verify cycle \(planned/i);
    expect(text).not.toMatch(/verify-cycle-planned/i);
    expect(text).not.toMatch(/agent merge is not live/i);
    expect(text).not.toMatch(/until `?verdict`? is (a )?required/i);
    expect(text).not.toMatch(/once `?verdict`? is (live|a required)/i);
    expect(text).not.toMatch(/(verify|verdict)[^.]{0,60}does not gate the merge/i);
    expect(text).not.toMatch(/before `?verdict`?.{0,20} (is live|becomes required)/i);
    expect(text).not.toMatch(/agents ask the owner before (you )?merg/i);
    expect(text).not.toMatch(/, `reviews\/<pr>\.md`/);
    expect(text).not.toMatch(/until the `?verdict`? check exists/i);
    expect(text).not.toMatch(/once they are required/i);
  });
});
