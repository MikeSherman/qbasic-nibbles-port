import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from '@typescript-eslint/eslint-plugin';

// Browser and node globals are listed by hand; the `globals` package is not a declared dependency.
// shortcut: add `globals` as a devDependency if this list keeps growing.
const globals = Object.fromEntries(
  ['process', 'console', 'document', 'window', 'HTMLCanvasElement', 'CanvasRenderingContext2D', 'Buffer'].map((name) => [
    name,
    'readonly',
  ]),
);

// src/sim and src/render must be deterministic (ADR 0015): no clock, no randomness, no DOM or host
// API, no import of the page, audio or tool layers. Tests are exempt (they read fixtures from disk).
// tools/lint-determinism.test.ts proves each ban.
const deterministic = {
  globals: [
    'Date', 'performance', 'setTimeout', 'setInterval', 'setImmediate', 'clearTimeout', 'clearInterval',
    'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame', 'window', 'document', 'navigator',
    'globalThis', 'self', 'crypto', 'fetch', 'localStorage', 'sessionStorage', 'process',
  ].map((name) => ({ name, message: 'src/sim and src/render are deterministic: no clock, randomness, DOM or host API.' })),
  properties: [{ object: 'Math', property: 'random', message: 'Use the QBasic RNG in src/sim/rng.ts.' }],
  imports: {
    patterns: [
      { group: ['**/ui/**', '**/audio/**', '**/tools/**'], message: 'src/sim and src/render must not import the page, audio or tool layers.' },
      { group: ['node:*'], message: 'src/sim and src/render use no host modules.' },
    ],
  },
};

export default defineConfig([
  // Every folder in .gitignore: local output a clone does not have. Keep in step with .gitignore;
  // tools/lint-ignores.test.ts checks it.
  { ignores: ['node_modules/', 'build/', 'dist/', 'coverage/', 'test-results/', 'playwright-report/', 'e2e-out/', 'evidence/'] },
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs['flat/recommended']],
    languageOptions: { globals },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['**/*.mjs', '**/*.js'],
    languageOptions: { globals },
  },
  {
    files: ['src/sim/**/*.ts', 'src/render/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-globals': ['error', ...deterministic.globals],
      'no-restricted-properties': ['error', ...deterministic.properties],
      'no-restricted-imports': ['error', deterministic.imports],
    },
  },
]);
