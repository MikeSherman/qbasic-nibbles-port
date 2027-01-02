import { describe, expect, it } from 'vitest';
import { parseFramemd5, stableRuns } from './stable-frames.mjs';

// A held tick is a run of equal frames in the recorded video. Two runs agree when their held frames agree.
describe('parseFramemd5', () => {
  it('keeps video stream 0 only (dx-capture also records audio)', () => {
    const text = '0,  0,  0,  1,  134400, aaaa\n1,  0,  0,  1024,  4096, zzzz\n0,  1,  1,  1,  134400, bbbb\n';
    expect(parseFramemd5(text)).toEqual(['aaaa', 'bbbb']);
  });

  it('reads the md5 column and skips comment lines', () => {
    const text = '#format: frame checksums\n#tb 0: 1/70\n0,  0,  0,  1,  134400, aaaa\n0,  1,  1,  1,  134400, bbbb\n';
    expect(parseFramemd5(text)).toEqual(['aaaa', 'bbbb']);
  });
});

describe('stableRuns', () => {
  it('keeps only runs of at least minRun equal frames, in order', () => {
    const frames = ['a', 'b', 'b', 'c', 'c', 'c', 'c', 'd', 'c', 'c', 'c', 'c'];
    expect(stableRuns(frames, 3)).toEqual([
      { hash: 'c', start: 3, length: 4 },
      { hash: 'c', start: 8, length: 4 },
    ]);
  });

  it('returns nothing for a video with no held frame', () => {
    expect(stableRuns(['a', 'b', 'a', 'b'], 2)).toEqual([]);
  });

  it('counts a run that reaches the last frame', () => {
    expect(stableRuns(['x', 'y', 'y', 'y'], 3)).toEqual([{ hash: 'y', start: 1, length: 3 }]);
  });
});
