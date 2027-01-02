// The oracle tool (B3 part 2): runs the real game in DOSBox-X and writes the text screen and cursor once per tick.
//   node oracle/run-oracle.mjs list
//   node oracle/run-oracle.mjs scenario NAME --out DIR [--runs 3] [--docker IMAGE] [--hold 8] [--limit 90]
//   node oracle/run-oracle.mjs smoke --out DIR [--docker IMAGE] [--ticks 3]     the game with its own timing, cycles fixed 10000
//   node oracle/run-oracle.mjs hang --out DIR --docker IMAGE                    tests the kill path with a program that never ends
// Needs NIBBLES.BAS and QBASIC.EXE in the repo root (the owner's copies, never committed) and dosbox-x or docker.
// No AUTOTYPE: the menu answers and the tick keys are in the patched copy. It prints counts and hashes, never the
// bytes of a Microsoft file; the screens it writes are the game's output, as text, for fixtures.
// Exit: 0 all checks held, 1 a check failed, 2 usage, 3 the emulator crashed twice.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { makeRunner } from './lib/dosbox-run.mjs';
import { SCENARIOS, scenario } from './lib/scenarios.mjs';
import { dumpHashes, parseDump, renderText } from './lib/text-dump.mjs';
import { hangProgram, smokeRun, tickStill } from './lib/tick-patch.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const { positionals, values: a } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' }, runs: { type: 'string', default: '3' }, docker: { type: 'string' }, limit: { type: 'string', default: '90' },
    hold: { type: 'string', default: '8' }, ticks: { type: 'string' }, kill: { type: 'string' },
  },
});
const [mode, name] = positionals;
if (mode === 'list') {
  for (const [k, s] of Object.entries(SCENARIOS)) console.log(`${k}\t${s.ticks} ticks, seed ${s.seed}\t${s.note}`);
  process.exit(0);
}
if (!['scenario', 'smoke', 'hang'].includes(mode) || !a.out || (mode === 'scenario' && !name)) {
  console.error('usage: run-oracle.mjs list | scenario NAME|smoke|hang --out DIR [--runs N] [--docker IMAGE] [--hold 8] [--limit 90] [--ticks N]');
  process.exit(2);
}
const out = path.resolve(a.out);
const source = () => readFileSync(path.join(repo, 'NIBBLES.BAS')).toString('latin1').split(/\r?\n/);
const sha = (b) => createHash('sha256').update(b).digest('hex');
const make = (o) => makeRunner({ repo, out, docker: a.docker, cycles: 'fixed 10000', ...o });

/** Read a run's dump; keep the text screens next to it. Returns null when the run wrote none. */
function readDump(work) {
  const f = path.join(work, 'DUMP.BIN');
  if (!existsSync(f)) return null;
  const recs = parseDump(readFileSync(f));
  writeFileSync(path.join(work, 'screens.txt'), recs.map((r, i) => `--- record ${i}\n${renderText(r)}`).join('\n') + '\n');
  writeFileSync(path.join(work, 'cells.sha256'), dumpHashes(recs).join('\n') + '\n');
  return recs;
}

if (mode === 'scenario') {
  const s = scenario(name);
  const bas = tickStill(source(), { ticks: Number(a.ticks ?? s.ticks), holdFrames: Number(a.hold), seed: s.seed, keys: s.keys, dump: true });
  const run = make({ limit: Number(a.limit) });
  const runs = Number(a.runs);
  const seqs = [];
  for (let n = 1; n <= runs; n++) {
    const r = run(bas);
    const done = existsSync(path.join(r.work, 'DONE.TXT'));
    const recs = readDump(r.work);
    rmSync(path.join(r.work, 'QBASIC.EXE'), { force: true });
    const hashes = recs ? dumpHashes(recs) : [];
    console.log(`run ${n}: DONE.TXT ${done}; ${hashes.length} records; sha256 of the record hashes ${sha(hashes.join('\n')).slice(0, 16)}`);
    seqs.push(done ? hashes : null);
  }
  const first = seqs[0];
  const same = first && first.length > 0 && seqs.every((h) => h && h.length === first.length && h.every((x, i) => x === first[i]));
  console.log(`scenario ${name}: cell and cursor hashes equal in all ${runs} runs: ${same ? 'YES' : 'NO'} (${first ? first.length : 0} records per run)`);
  process.exit(same ? 0 : 1);
}

if (mode === 'smoke') {
  const ticks = Number(a.ticks ?? 3);
  const r = make({ limit: Number(a.limit) })(smokeRun(source(), { ticks }));
  const done = existsSync(path.join(r.work, 'DONE.TXT'));
  const recs = readDump(r.work) ?? [];
  rmSync(path.join(r.work, 'QBASIC.EXE'), { force: true });
  // the playfield has a border of non-blank cells; a screen with few cells set would mean the game did not start
  const filled = recs.length ? recs[recs.length - 1].cells.filter((c) => c.ch !== 0x20 && c.ch !== 0).length : 0;
  const ok = done && recs.length >= ticks;
  console.log(`smoke (cycles fixed 10000, calibration and delay loop unpatched): DONE.TXT ${done}; ${recs.length} records; ${filled} non-blank cells in the last screen`);
  process.exit(ok && filled > 100 ? 0 : 1);
}

// hang: DOSBox-X's own limit is far away, so only the kill inside the container can end the run
if (!a.docker) { console.error('hang needs --docker IMAGE: the kill path under test is the one inside the container'); process.exit(2); }
const killAfter = Number(a.kill ?? 15);
const r = make({ limit: 600, killAfter })(hangProgram());
rmSync(path.join(r.work, 'QBASIC.EXE'), { force: true });
const killed = r.status === 137 || r.status === 124;
const quick = r.seconds < killAfter + 20;
console.log(`hang: exit ${r.status}; killed ${killed}; ended ${r.seconds.toFixed(1)} s after start (kill at ${killAfter} s); container left over ${r.leftover}`);
process.exit(killed && quick && !r.leftover ? 0 : 1);
