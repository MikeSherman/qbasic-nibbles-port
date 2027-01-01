import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// src/sim and src/render must be deterministic (ADR 0015): no clock, no randomness, no DOM, no import of
// the page, audio or tool layers. eslint.config.js bans these there; this test lints probe snippets as if
// they lived in those folders, so weakening or deleting a ban turns it red.
const eslint = new ESLint();

async function ruleIds(code: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => m.ruleId ?? `fatal: ${m.message}`);
}

const banned: [string, string][] = [
  ['Math.random()', 'no-restricted-properties'],
  ['Date.now()', 'no-restricted-globals'],
  ['new Date()', 'no-restricted-globals'],
  ['performance.now()', 'no-restricted-globals'],
  ['setTimeout(() => {}, 1)', 'no-restricted-globals'],
  ['setInterval(() => {}, 1)', 'no-restricted-globals'],
  ['requestAnimationFrame(() => {})', 'no-restricted-globals'],
  ['window.innerWidth', 'no-restricted-globals'],
  ['document.title', 'no-restricted-globals'],
  ['globalThis.Date', 'no-restricted-globals'],
  ['crypto.getRandomValues(new Uint8Array(1))', 'no-restricted-globals'],
];

const bannedImports = [
  "import { Flow } from '../ui/flow.ts';",
  "import { x } from '../audio/x.ts';",
  "import { readFileSync } from 'node:fs';",
];

describe('determinism bans in src/sim and src/render', () => {
  for (const folder of ['src/sim', 'src/render']) {
    it.each(banned)(`${folder}: %s is an error`, async (expr, rule) => {
      expect(await ruleIds(`export const probe = () => ${expr};\n`, `${folder}/probe.ts`)).toContain(rule);
    });

    it.each(bannedImports)(`${folder}: %s is an error`, async (line) => {
      expect(await ruleIds(`${line}\n`, `${folder}/probe.ts`)).toContain('no-restricted-imports');
    });

    it(`${folder}: pure code passes`, async () => {
      expect(await ruleIds('export const probe = () => [Math.floor(1.5)];\n', `${folder}/probe.ts`)).toEqual([]);
    });
  }

  it('tests and other folders are not covered', async () => {
    expect(await ruleIds('export const t = () => Date.now();\n', 'src/sim/probe.test.ts')).toEqual([]);
    expect(await ruleIds('export const t = () => Date.now();\n', 'src/ui/probe.ts')).toEqual([]);
  });
});
