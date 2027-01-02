// One DOSBox-X run in its own folder, on this host or in the oracle image (docker). Shared by run-spike.mjs and
// run-oracle.mjs. It never prints or copies the bytes of a Microsoft file: QBASIC.EXE is copied into the run folder
// (the caller removes it), the patched source is given by the caller.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** A crashed emulator stops the batch after this many crashes, so a crash cannot repeat run after run. */
export const MAX_CRASHES = 2;

/**
 * @param {{repo: string, out: string, cycles?: string, docker?: string, limit?: number, killAfter?: number, keys?: string, wait?: string, pace?: string}} o
 *   limit: DOSBox-X's own time limit in seconds. killAfter: seconds before the emulator is killed from outside
 *   (inside the container for docker); it must be longer than what a run needs. keys: opt-in AUTOTYPE, for probes only.
 */
export function makeRunner(o) {
  const { repo, out, cycles = 'fixed 10000', docker, limit = 90, keys = '', wait = '6', pace = '0.3' } = o;
  const killAfter = o.killAfter ?? limit + 60;
  let crashes = 0;
  let n = 0;

  /**
   * @param {Buffer|string} bas the source to run as GAME.BAS
   * @param {{capture?: boolean, name?: string}} [opt] capture: record video with dx-capture
   * @returns {{work: string, status: number|null, signal: string|null, seconds: number, leftover: boolean}}
   */
  return function runOnce(bas, { capture = false, name } = {}) {
    n++;
    const work = path.join(out, name ?? `run-${String(n).padStart(2, '0')}`);
    rmSync(work, { recursive: true, force: true });
    mkdirSync(work, { recursive: true });
    copyFileSync(path.join(repo, 'QBASIC.EXE'), path.join(work, 'QBASIC.EXE'));
    writeFileSync(path.join(work, 'GAME.BAS'), bas);
    const conf = [
      readFileSync(path.join(repo, 'docs/dos/dosbox-x.nibbles.conf'), 'utf8'),
      '[cpu]', `cycles=${cycles}`, '',
      // the mount line is silenced and the screen cleared: it would print the host path into the first frames
      '[autoexec]', '@echo off', `mount c ${docker ? '/work' : work} > NUL`, 'c:', 'cls',
      ...(keys ? [`autotype -w ${wait} -p ${pace} ${keys}`] : []),
      capture ? 'dx-capture /V qbasic /run GAME.BAS' : 'qbasic /run GAME.BAS',
      'exit', '',
    ].join('\n');
    writeFileSync(path.join(work, 'run.conf'), conf);
    const args = ['-conf', 'run.conf', '-set', 'midi mididevice=none', '-fastlaunch', '-nolog', '-exit', '-time-limit', String(limit)];
    const started = Date.now();
    const cname = `nibbles-oracle-${process.pid}-${n}`;
    // --init: xvfb-run waits for a signal from Xvfb and hangs when it is PID 1 in the container.
    // The kill runs inside the container (timeout -s KILL): killing the docker client would leave the container running.
    const r = docker
      ? spawnSync('docker', ['run', '--rm', '--init', '--name', cname, '--platform', 'linux/amd64', '-v', `${work}:/work`, '-w', '/work', docker, 'timeout', '-s', 'KILL', String(killAfter), 'xvfb-run', '-a', 'dosbox-x', ...args], { stdio: 'ignore' })
      : spawnSync('dosbox-x', args, { cwd: work, stdio: 'ignore', timeout: killAfter * 1000, killSignal: 'SIGKILL' });
    const seconds = (Date.now() - started) / 1000;
    let leftover = false;
    if (docker) {
      // belt and braces: a container of this run must not outlive it
      const ps = spawnSync('docker', ['ps', '-aq', '--filter', `name=${cname}`], { encoding: 'utf8' });
      leftover = ps.stdout.trim() !== '';
      if (leftover) spawnSync('docker', ['rm', '-f', cname], { stdio: 'ignore' });
    }
    console.log(`run ${n}: emulator exit ${r.status ?? r.signal} after ${seconds.toFixed(1)} s${leftover ? ' (container was left over and removed)' : ''}`);
    // a crash is a signal other than our own kill; docker reports a crash as 139 and the kill as 137
    if ((r.signal && r.signal !== 'SIGKILL') || r.status === 139) {
      crashes++;
      if (crashes >= MAX_CRASHES) {
        console.error(`stopped: the emulator crashed ${crashes} times (${r.signal ?? r.status}); no more runs`);
        process.exit(3);
      }
    }
    return { work, status: r.status, signal: r.signal, seconds, leftover };
  };
}
