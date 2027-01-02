// B3 part 1 runner: the tick-still spike and the conf probe, on this host or in the oracle image (docker).
//   node oracle/run-spike.mjs tick --out DIR [--runs 3] [--cycles "fixed 10000"] [--docker IMAGE] [--keys "k k"]
//   node oracle/run-spike.mjs cal  --out DIR [--runs 40] [--cycles "fixed 30000"] [--docker IMAGE] [--keys "k k"]
// Needs NIBBLES.BAS and QBASIC.EXE in the repo root (the owner's copies, never committed), dosbox-x (or docker) and,
// for `tick`, ffmpeg on the host. It prints hashes and counts, never the bytes of a Microsoft file.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { parseFramemd5, stableRuns } from './lib/stable-frames.mjs';
import { makeRunner } from './lib/dosbox-run.mjs';
import { calibrationProbe, tickStill } from './lib/tick-patch.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const { positionals, values: a } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    runs: { type: 'string' },
    cycles: { type: 'string', default: 'fixed 10000' },
    docker: { type: 'string' },
    keys: { type: 'string', default: '' },
    wait: { type: 'string', default: '6' },
    pace: { type: 'string', default: '0.3' },
    limit: { type: 'string', default: '90' },
    hold: { type: 'string', default: '8' },
    ticks: { type: 'string', default: '24' },
    seed: { type: 'string', default: '1' },
  },
});
const mode = positionals[0];
if (!['tick', 'cal'].includes(mode) || !a.out) {
  console.error('usage: run-spike.mjs tick|cal --out DIR [--runs N] [--cycles "fixed 10000"] [--docker IMAGE] [--keys "k k k"]');
  process.exit(2);
}
// Both copies get their keys from the patch. --keys adds DOSBox-X AUTOTYPE, which crashed DOSBox-X 2026.12.01 on macOS
// at exit in every run (thread Typer::Callback, SIGSEGV), so it is off unless asked for.
const keys = a.keys;
const runs = Number(a.runs ?? (mode === 'tick' ? 3 : 40));
const out = path.resolve(a.out);
const src = readFileSync(path.join(repo, 'NIBBLES.BAS')).toString('latin1').split(/\r?\n/);
const bas = mode === 'tick' ? tickStill(src, { ticks: Number(a.ticks), holdFrames: Number(a.hold), seed: Number(a.seed), keys: { 6: 'UP', 12: 'LEFT' } }) : calibrationProbe(src, { typed: Boolean(keys) });
const run = makeRunner({ repo, out, cycles: a.cycles, docker: a.docker, limit: Number(a.limit), keys, wait: a.wait, pace: a.pace });
/** One emulator run in its own folder. Returns the folder. */
const runOnce = (n) => run(bas, { capture: mode === 'tick', name: `run-${String(n).padStart(2, '0')}` }).work;

if (mode === 'cal') {
  const counts = { ok: 0, divzero: 0, other: 0, none: 0 };
  for (let n = 1; n <= runs; n++) {
    const work = runOnce(n);
    const f = path.join(work, 'CAL.TXT');
    const t = existsSync(f) ? readFileSync(f, 'latin1').replace(/\s+/g, ' ').trim() : '';
    const kind = t === 'OK' ? 'ok' : t === 'ERR 11' ? 'divzero' : t ? 'other' : 'none';
    counts[kind]++;
    console.log(`run ${n}: CAL.TXT = ${JSON.stringify(t)}`);
    rmSync(path.join(work, 'QBASIC.EXE'), { force: true });
  }
  console.log(`conf probe, cycles=${a.cycles}: division by zero in ${counts.divzero} of ${runs} runs; ok ${counts.ok}; other error ${counts.other}; no result ${counts.none}`);
  process.exit(counts.other + counts.none > 0 ? 1 : 0);
}

const all = [];
for (let n = 1; n <= runs; n++) {
  const work = runOnce(n);
  const cap = path.join(work, 'capture');
  const avi = existsSync(cap) ? readdirSync(cap).filter((f) => f.endsWith('.avi')).sort() : [];
  const done = existsSync(path.join(work, 'DONE.TXT'));
  rmSync(path.join(work, 'QBASIC.EXE'), { force: true });
  if (!avi.length) { console.log(`run ${n}: no video, DONE.TXT ${done}`); all.push(null); continue; }
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(cap, avi[avi.length - 1]), '-an', '-f', 'framemd5', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const frames = parseFramemd5(r.stdout);
  const held = stableRuns(frames, Math.max(2, Number(a.hold) - 2));
  writeFileSync(path.join(work, 'held.txt'), held.map((h) => `${h.hash} ${h.length}`).join('\n') + '\n');
  console.log(`run ${n}: DONE.TXT ${done}; ${frames.length} video frames; ${held.length} held frames`);
  all.push(held.map((h) => h.hash));
}
const first = all[0];
const same = first && all.every((h) => h && h.length === first.length && h.every((x, i) => x === first[i]));
console.log(`held-frame hash sequences equal in all ${runs} runs: ${same ? 'YES' : 'NO'} (${first ? first.length : 0} held frames per run)`);
process.exit(same ? 0 : 1);
