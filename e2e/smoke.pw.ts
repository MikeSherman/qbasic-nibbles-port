import { expect, test } from '@playwright/test';

test('the page loads and shows one 640x350 canvas without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  await expect(page).toHaveTitle('Nibbles');
  const canvas = page.locator('canvas#screen');
  await expect(canvas).toHaveCount(1);
  expect(await canvas.evaluate((c: HTMLCanvasElement) => [c.width, c.height])).toEqual([640, 350]);
  // the placeholder screen is all black
  const pixel = await canvas.evaluate((c: HTMLCanvasElement) => Array.from(c.getContext('2d')!.getImageData(320, 175, 1, 1).data));
  expect(pixel).toEqual([0, 0, 0, 255]);
  expect(errors).toEqual([]);
});
