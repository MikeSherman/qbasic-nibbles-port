// Frame hashes of a recorded video, and the runs of equal frames in them. A tick held still shows as one such run.

/** The md5 column of `ffmpeg -f framemd5` output, one per frame, comment lines skipped. */
export function parseFramemd5(text) {
  return text
    .split('\n')
    .filter((l) => l.trim() !== '' && !l.startsWith('#') && l.split(',')[0].trim() === '0')
    .map((l) => l.split(',').pop().trim());
}

/** Runs of at least `minRun` equal consecutive frames: [{hash, start, length}] in video order. */
export function stableRuns(frames, minRun) {
  const runs = [];
  let start = 0;
  for (let i = 1; i <= frames.length; i++) {
    if (i < frames.length && frames[i] === frames[start]) continue;
    if (i - start >= minRun) runs.push({ hash: frames[start], start, length: i - start });
    start = i;
  }
  return runs;
}
