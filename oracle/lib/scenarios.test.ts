import { describe, expect, it } from 'vitest';
import { SCENARIOS, scenario } from './scenarios.mjs';

describe('scenarios', () => {
  it('have a name, ticks and keys inside the run', () => {
    for (const [name, s] of Object.entries(SCENARIOS)) {
      expect(name).toMatch(/^[a-z][a-z0-9-]*$/);
      for (const [tick, key] of Object.entries(s.keys)) {
        expect(Number(tick)).toBeGreaterThan(0);
        expect(Number(tick)).toBeLessThanOrEqual(s.ticks);
        expect(['UP', 'DOWN', 'LEFT', 'RIGHT']).toContain(key);
      }
    }
  });
  it('an unknown name lists the known ones', () => expect(() => scenario('nope')).toThrow(/straight/));
});
