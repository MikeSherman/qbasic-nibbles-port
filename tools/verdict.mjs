// The `verdict` job (ADR 0010, docs/verify-agent.md): a PR needs reviews/<pr>.md that says `verdict: pass` for
// its own change. Reads git objects only (no checkout of the head needed), so it also runs on a fork PR.
// usage: node tools/verdict.mjs <pr-number> <base-sha> <head-sha>     (run inside the repo, full history)
// Tested by tools/verdict.test.ts on temp git repos.
// shortcut: the "unchanged since the reviewed sha" test compares the added and removed lines of the PR's own
// diff (outside reviews/), not the tree. A hidden edit that repeats a line the PR already adds and removes
// in the same file is not seen. The verify agent's diff read is the second check. Upgrade: compare patch ids.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
const tryGit = (cwd, ...args) => {
  try {
    return git(cwd, ...args);
  } catch {
    return null;
  }
};

// The PR's own change outside reviews/*.md (only a markdown file directly in reviews/ is free): the diff from the merge base of (base, commit) to commit, reduced to
// file headers and changed lines, so moved line numbers and blob ids (from a merge of main) do not count.
function ownChange(cwd, base, commit) {
  const mb = tryGit(cwd, 'merge-base', base, commit)?.trim();
  if (!mb) return null;
  const diff = git(cwd, 'diff', '--no-color', '--no-ext-diff', '--no-renames', '-U0', mb, commit, '--', '.', ':(exclude,glob)reviews/*.md');
  return diff
    .split('\n')
    .filter((l) => /^(diff --git |new file mode|deleted file mode|old mode|new mode|Binary files|[+-])/.test(l))
    .join('\n');
}

function parseReview(text) {
  const [head, ...rest] = text.split(/^## /m);
  const fields = new Map();
  for (const line of head.split('\n')) {
    const m = /^([a-z-]+): ?(.*)$/.exec(line);
    if (m && !fields.has(m[1])) fields.set(m[1], m[2].trim());
  }
  const section = rest.find((s) => s.startsWith('Commands and raw output')) ?? null;
  return { fields, section };
}

function checkCommands(section) {
  if (section === null) return ['no "## Commands and raw output" section'];
  const blocks = []; // { cmd, exits: number[] }
  for (const line of section.split('\n').slice(1)) {
    if (line.startsWith('$ ')) blocks.push({ cmd: line.slice(2).trim(), exits: [] });
    else if (blocks.length) {
      const m = /^exit: (\d+)$/.exec(line);
      if (m) blocks.at(-1).exits.push(Number(m[1]));
    }
  }
  if (blocks.length === 0) return ['the review has no "$ " command block'];
  const problems = [];
  const last = new Map();
  for (const b of blocks) {
    if (b.exits.length === 0) problems.push(`command "${b.cmd}" has no "exit: N" line`);
    else last.set(b.cmd, b.exits.at(-1));
  }
  for (const [cmd, code] of last) if (code !== 0) problems.push(`the last run of "${cmd}" exited ${code}`);
  return problems;
}

export function checkVerdict({ cwd, pr, base, head }) {
  const file = `reviews/${pr}.md`;
  const text = tryGit(cwd, 'show', `${head}:${file}`);
  if (text === null) return [`${file} is missing at ${head}`];

  const problems = [];
  if (text.split('\n')[0] !== 'verdict: pass') problems.push('line 1 must be exactly "verdict: pass"');

  const { fields, section } = parseReview(text);
  if (fields.get('pr') !== String(pr)) problems.push(`pr: must be ${pr}`);
  if (!fields.get('checks-run')) problems.push('checks-run is empty');
  problems.push(...checkCommands(section));

  const reviewed = fields.get('reviewed-sha') ?? '';
  if (!/^[0-9a-f]{40}$/.test(reviewed)) {
    problems.push('reviewed-sha must be 40 hex');
    return problems;
  }
  if (tryGit(cwd, 'cat-file', '-e', `${reviewed}^{commit}`) === null) {
    problems.push(`reviewed-sha ${reviewed} is not a commit in this repository`);
    return problems;
  }
  if (tryGit(cwd, 'merge-base', '--is-ancestor', reviewed, head) === null) {
    problems.push(`reviewed-sha ${reviewed} is not an ancestor of the head ${head}`);
    return problems;
  }
  const then = ownChange(cwd, base, reviewed);
  const now = ownChange(cwd, base, head);
  if (then === null || now === null) problems.push(`no merge base between ${base} and the reviewed sha or the head`);
  else if (then !== now) problems.push('the PR\'s own change outside reviews/ changed since the reviewed sha: it needs a new review');
  return problems;
}

if (fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const [pr, base, head] = process.argv.slice(2);
  if (!/^\d+$/.test(pr ?? '') || !base || !head) {
    console.error('usage: node tools/verdict.mjs <pr-number> <base-sha> <head-sha>');
    process.exit(2);
  }
  const problems = checkVerdict({ cwd: process.cwd(), pr, base, head });
  if (problems.length) {
    console.error(`verdict: FAIL for PR ${pr} at ${head}\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`verdict: pass for PR ${pr} at ${head} (reviews/${pr}.md binds the PR's own change)`);
}
