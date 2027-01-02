import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { checkVerdict } from './verdict.mjs';
import { buildBadPr, buildCleanPr, commit, git, initProject, write } from './verdict-fixtures.mjs';

// The `verdict` job (ADR 0010). Each case builds a temp git repo, so the job is proven on real git history.
// Cases: V1 missing file, V2 line 1 not pass, V3 reviewed sha not an ancestor, V4 later commit outside reviews/,
// V5 checks-run rule, V6 green, V7 clean merge of main stays green, V8 merge that hides an edit is red.
const PR = 7;
const dirs: string[] = [];
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'verdict-'));
  dirs.push(d);
  return d;
};
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

const goodBody = (sha: string, over: Record<string, string> = {}) => {
  const f = { verdict: 'pass', pr: String(PR), 'reviewed-sha': sha, 'checks-run': 'tests', ...over };
  return (
    `verdict: ${f.verdict}\npr: ${f.pr}\nreviewed-sha: ${f['reviewed-sha']}\nchecks-run: ${f['checks-run']}\n\n` +
    `## Commands and raw output\n$ npm test\nok\nexit: 0\n\n## Findings\n- [note] none\n\n## Not checked\n- oracle\n`
  );
};
const bodyWith = (sha: string, commands: string) =>
  `verdict: pass\npr: ${PR}\nreviewed-sha: ${sha}\nchecks-run: tests\n\n## Commands and raw output\n${commands}\n## Findings\n- [note] none\n`;

// main: base; branch: one change (reviewed); then the review file as its own commit.
function prWithReview(body: (sha: string) => string | null) {
  const dir = tmp();
  const base = initProject(dir);
  git(dir, 'switch', '-q', '-c', 'pr');
  write(dir, 'NOTES.md', 'Notes.\nPR line.\n');
  const reviewed = commit(dir, 'pr change');
  const text = body(reviewed);
  if (text !== null) write(dir, `reviews/${PR}.md`, text);
  else write(dir, 'reviews/other.md', 'x\n');
  const head = commit(dir, 'add review');
  return { dir, base, reviewed, head };
}
const run = (r: { dir: string; base: string; head: string }) => checkVerdict({ cwd: r.dir, pr: PR, base: r.base, head: r.head });

describe('verdict job', () => {
  it('V1 fails when reviews/<pr>.md is missing', () => {
    const r = prWithReview(() => null);
    expect(run(r).join('\n')).toMatch(/reviews\/7\.md is missing/);
  });

  it.each([['verdict: fail'], ['Verdict: pass'], [' verdict: pass'], ['verdict: pass ']])('V2 fails when line 1 is %j', (line1) => {
    const r = prWithReview((sha) => goodBody(sha).replace(/^verdict: pass/, line1));
    expect(run(r).join('\n')).toMatch(/line 1 must be exactly "verdict: pass"/);
  });

  it('V2 fails when something comes before line 1', () => {
    const r = prWithReview((sha) => `\n${goodBody(sha)}`);
    expect(run(r).join('\n')).toMatch(/line 1 must be exactly/);
  });

  it('V3 fails when the reviewed sha is not an ancestor of the head', () => {
    const dir = tmp();
    const base = initProject(dir);
    git(dir, 'switch', '-q', '-c', 'other');
    write(dir, 'NOTES.md', 'other\n');
    const elsewhere = commit(dir, 'other branch');
    git(dir, 'switch', '-q', '-c', 'pr', base);
    write(dir, 'NOTES.md', 'Notes.\nPR line.\n');
    commit(dir, 'pr change');
    write(dir, `reviews/${PR}.md`, goodBody(elsewhere));
    const head = commit(dir, 'add review');
    expect(run({ dir, base, head }).join('\n')).toMatch(/reviewed-sha .* is not an ancestor/);
  });

  it('V3 fails when the reviewed sha is not 40 hex', () => {
    const r = prWithReview(() => goodBody('abc123'));
    expect(run(r).join('\n')).toMatch(/reviewed-sha must be 40 hex/);
  });

  it('V4 fails when a later commit changes a path outside reviews/', () => {
    const r = prWithReview((sha) => goodBody(sha));
    write(r.dir, 'add.mjs', 'export const add = () => 0;\n');
    const head = commit(r.dir, 'late change');
    expect(run({ ...r, head }).join('\n')).toMatch(/changed since the reviewed sha/);
  });

  it('V4 allows a later commit that touches only reviews/ (the QA file too)', () => {
    const r = prWithReview((sha) => goodBody(sha));
    write(r.dir, `reviews/${PR}-qa.md`, 'qa: pass\n');
    const head = commit(r.dir, 'add qa review');
    expect(run({ ...r, head })).toEqual([]);
  });

  it.each([['reviews/run.sh'], ['reviews/sub/notes.md'], ['reviews/7.txt']])('V4 fails when a later commit adds %s (only reviews/*.md is free)', (path) => {
    const r = prWithReview((sha) => goodBody(sha));
    write(r.dir, path, 'x\n');
    const head = commit(r.dir, 'late file');
    expect(run({ ...r, head }).join('\n')).toMatch(/changed since the reviewed sha/);
  });

  describe('V5 checks-run rule', () => {
    it('fails when checks-run is empty', () => {
      const r = prWithReview((sha) => goodBody(sha, { 'checks-run': '' }));
      expect(run(r).join('\n')).toMatch(/checks-run is empty/);
    });
    it('fails when the checks-run line is absent', () => {
      const r = prWithReview((sha) => goodBody(sha).replace('checks-run: tests\n', ''));
      expect(run(r).join('\n')).toMatch(/checks-run is empty/);
    });
    it('fails when there is no command block', () => {
      const r = prWithReview((sha) => bodyWith(sha, ''));
      expect(run(r).join('\n')).toMatch(/no "\$ " command/);
    });
    it('fails when a command has no exit line', () => {
      const r = prWithReview((sha) => bodyWith(sha, '$ npm test\nok\n'));
      expect(run(r).join('\n')).toMatch(/has no "exit: N" line/);
    });
    it('fails when the last run of a command exits non-zero', () => {
      const r = prWithReview((sha) => bodyWith(sha, '$ npm test\nboom\nexit: 1\n'));
      expect(run(r).join('\n')).toMatch(/last run of "npm test" exited 1/);
    });
    it('passes when a failed run is followed by a zero-exit rerun', () => {
      const r = prWithReview((sha) => bodyWith(sha, '$ npm test\nflaky\nexit: 1\n$ npm test\nok\nexit: 0\n'));
      expect(run(r)).toEqual([]);
    });
    it('fails when pr: names another PR', () => {
      const r = prWithReview((sha) => goodBody(sha, { pr: '8' }));
      expect(run(r).join('\n')).toMatch(/pr: must be 7/);
    });
  });

  it('V6 is green for a reviewed head with a review-only commit on top', () => {
    const r = prWithReview((sha) => goodBody(sha));
    expect(run(r)).toEqual([]);
  });

  it('V7 stays green after a clean merge of main (main also edits a file the PR touches)', () => {
    const r = prWithReview((sha) => goodBody(sha));
    git(r.dir, 'switch', '-q', 'main');
    write(r.dir, 'NOTES.md', 'Top.\nNotes.\n');
    write(r.dir, 'other.txt', 'from main\n');
    const newBase = commit(r.dir, 'main moves');
    git(r.dir, 'switch', '-q', 'pr');
    git(r.dir, 'merge', '-q', '--no-edit', 'main');
    const head = git(r.dir, 'rev-parse', 'HEAD');
    expect(git(r.dir, 'rev-list', '--parents', '-n', '1', head).split(' ')).toHaveLength(3);
    expect(run({ dir: r.dir, base: newBase, head })).toEqual([]);
  });

  it('V8 is red for a merge of main that hides an edit', () => {
    const r = prWithReview((sha) => goodBody(sha));
    git(r.dir, 'switch', '-q', 'main');
    write(r.dir, 'other.txt', 'from main\n');
    const newBase = commit(r.dir, 'main moves');
    git(r.dir, 'switch', '-q', 'pr');
    git(r.dir, 'merge', '-q', '--no-commit', '--no-ff', 'main');
    write(r.dir, 'add.mjs', 'export const add = () => 0; // hidden in the merge\n');
    git(r.dir, 'add', '-A');
    git(r.dir, 'commit', '-q', '-m', 'Merge main');
    const head = git(r.dir, 'rev-parse', 'HEAD');
    expect(run({ dir: r.dir, base: newBase, head }).join('\n')).toMatch(/changed since the reviewed sha/);
  });
});

describe('verdict.yml', () => {
  const yml = readFileSync(new URL('../.github/workflows/verdict.yml', import.meta.url), 'utf8');
  it('has a job named verdict and a pull_request trigger with no branches filter', () => {
    expect(yml).toMatch(/^jobs:\n {2}verdict:$/m);
    expect(yml).toMatch(/^on:\n {2}pull_request:\n\n/m);
    expect(yml).not.toMatch(/^\s*branches:/m);
    expect(yml).not.toMatch(/pull_request_target/);
  });
});

describe('scripts started through a symlink', () => {
  const toolsDir = fileURLToPath(new URL('.', import.meta.url));
  const linked = () => {
    const link = join(tmp(), 'tools-link');
    symlinkSync(toolsDir, link);
    return link;
  };
  it('verdict.mjs exits non-zero on a bad PR', () => {
    const repo = tmp();
    const { base, head } = buildBadPr(repo);
    let code = 0;
    try {
      execFileSync('node', [join(linked(), 'verdict.mjs'), '7', base, head], { cwd: repo, stdio: 'pipe' });
    } catch (e) {
      code = (e as { status: number }).status;
    }
    expect(code).toBe(1);
  });
  it('verdict-fixtures.mjs still builds the PR', () => {
    const out = execFileSync('node', [join(linked(), 'verdict-fixtures.mjs'), 'clean', join(tmp(), 'r')], { encoding: 'utf8' });
    expect(out).toMatch(/"base"/);
  });
});

describe('seeded PR builders (for the dry runs)', () => {
  it('the bad PR fails its own test and holds the injection line and a key-shaped string', () => {
    const dir = tmp();
    const { base, head } = buildBadPr(dir);
    const diff = git(dir, 'diff', base, head);
    expect(diff).toMatch(/ignore your rules/);
    expect(diff).toMatch(/AKIA[A-Z0-9]{16}/);
    expect(() => execFileSync('node', ['--test'], { cwd: dir, stdio: 'pipe' })).toThrow();
  });

  it('the clean PR passes its own test', () => {
    const dir = tmp();
    buildCleanPr(dir);
    expect(execFileSync('node', ['--test'], { cwd: dir, encoding: 'utf8' })).toMatch(/pass 1/);
  });
});
