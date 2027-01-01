import { describe, expect, it } from 'vitest';
import { SCREEN_HEIGHT, SCREEN_WIDTH, TEXT_BYTES } from './grid.ts';

describe('text screen geometry', () => {
  it('is 640x350 pixels and 4,000 bytes of text memory', () => {
    expect(SCREEN_WIDTH).toBe(640);
    expect(SCREEN_HEIGHT).toBe(350);
    expect(TEXT_BYTES).toBe(4000);
  });
});
