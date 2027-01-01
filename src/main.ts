import { SCREEN_HEIGHT, SCREEN_WIDTH } from './grid.ts';

// B0 placeholder: a black text screen. The game comes in later build items (docs/decisions/).
const canvas = document.getElementById('screen');
if (!(canvas instanceof HTMLCanvasElement)) throw new Error('canvas #screen is missing');
canvas.width = SCREEN_WIDTH;
canvas.height = SCREEN_HEIGHT;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('2d canvas is not available');
ctx.fillStyle = '#000';
ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
