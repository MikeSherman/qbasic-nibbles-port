// The text screen of QBasic SCREEN 0 on an EGA machine: 80 columns by 25 rows of 8x14 pixel cells
// (ADR 0003, ADR 0006). The canvas is COLUMNS * CELL_WIDTH by ROWS * CELL_HEIGHT pixels.
export const COLUMNS = 80;
export const ROWS = 25;
export const CELL_WIDTH = 8;
export const CELL_HEIGHT = 14;
export const SCREEN_WIDTH = COLUMNS * CELL_WIDTH;
export const SCREEN_HEIGHT = ROWS * CELL_HEIGHT;
/** Bytes of text memory at B800:0000 for one page: one character and one attribute byte per cell. */
export const TEXT_BYTES = COLUMNS * ROWS * 2;
