// Named key scripts for the oracle runs. #20 (fixtures) and #21 (pixel frames) share these names, so a scenario is
// defined once. A script maps a tick number to an arrow key of player 1. A scenario is a run of `tickStill` with the
// same seed, the same menu answers (1 player, skill 90, speed-up Y, colour) and the same hold, so it is repeatable.
// New scenarios are added here, with their own name; a name is never reused for another script.

/** @type {Record<string, {ticks: number, seed: number, keys: Record<number, 'UP'|'DOWN'|'LEFT'|'RIGHT'>, note: string}>} */
export const SCENARIOS = {
  'straight': { ticks: 24, seed: 1, keys: {}, note: 'no key: the snake keeps its first direction' },
  'turn-up-left': { ticks: 24, seed: 1, keys: { 6: 'UP', 12: 'LEFT' }, note: 'the spike scenario: two turns' },
  'box': { ticks: 30, seed: 1, keys: { 5: 'UP', 10: 'LEFT', 15: 'DOWN', 20: 'RIGHT' }, note: 'four turns in a loop' },
  'wall-right': { ticks: 90, seed: 1, keys: {}, note: 'no key for 90 ticks: the snake meets the wall and dies' },
};

/** @param {string} name */
export function scenario(name) {
  const s = SCENARIOS[name];
  if (!s) throw new Error(`no scenario '${name}'; known: ${Object.keys(SCENARIOS).join(', ')}`);
  return s;
}
