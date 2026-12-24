import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { PixiSprite } from '@mcastiello/pixi-web-components';
import { getComponentUrl, getPageFilename, pageNames } from '../src/pages';

const animatedPages = ['AlphaFilter', 'BrightnessEffect', 'Index', 'PixiAnimatedSprite',
  'PixiParticles', 'PixiRenderTexture', 'PixiTilingSprite', 'PixiTween', 'UseAnimatedEffect',
  'UseAnimatedProgress', 'UseTweenAnimation'];

for (const name of pageNames) {
  const markup = readFileSync(new URL(`../src/views/pages/${getPageFilename(name)}`, import.meta.url), 'utf8');
  if (!markup.includes('data-demo=')) continue;

  test(`${name} renders its canvas examples and code`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).pathname.startsWith('/pixi-web-components/')) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(`./#${getComponentUrl(name)}`);
    const content = page.locator('.view-main');
    const canvases = content.locator('pixi-canvas canvas');
    await expect(canvases).toHaveCount([...markup.matchAll(/data-demo=/g)].length);
    for (const canvas of await canvases.all()) {
      await expect(canvas).toBeVisible();
      await expect.poll(() => canvas.evaluate((element) => element.width * element.height)).toBeGreaterThan(0);
    }
    await expect(content.locator('pre').first()).toContainText('import');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
}

const flybyFilterPages = new Set(['AlphaFilter', 'BrightnessEffect']);

for (const name of animatedPages) {
  test(`${name} advances between rendered frames`, async ({ page }) => {
    await page.goto(`./#${getComponentUrl(name)}`, { waitUntil: 'networkidle' });
    const canvas = page.locator('.view-main pixi-canvas canvas').first();
    await expect(canvas).toBeVisible();
    if (flybyFilterPages.has(name)) {
      // The sprite starts off-screen, so the first frames only show the static background.
      const ship = page.locator('.view-main pixi-canvas pixi-sprite').first();
      await expect.poll(() => ship.evaluate((node) => (node as PixiSprite).element.x), { timeout: 15_000 })
        .toBeGreaterThanOrEqual(0);
    }
    const first = await canvas.screenshot();
    await expect.poll(async () => (await canvas.screenshot()).equals(first)).toBe(false);
  });
}

test('loads the starter snippet and opens the canvas reference', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.view-main pre').first()).toContainText('initialiseTags');
  await page.locator('.view-main').getByRole('link', { name: 'PixiCanvas', exact: true }).click();
  await expect(page).toHaveURL(/#\/index\/components\/pixicanvas\/$/);
  await expect(page.getByText('Event Callbacks', { exact: true })).toBeVisible();
});

test('applies styles when the scene element changes CSS class', async ({ page }) => {
  await page.goto(`./#${getComponentUrl('PixiSprite')}`, { waitUntil: 'networkidle' });
  const canvas = page.locator('[data-demo="pixi-css-example"] canvas');
  await expect(canvas).toBeVisible();
  const firstFrame = await canvas.screenshot();
  await page.getByRole('button', { name: 'Toggle ship style' }).click();
  await expect.poll(async () => (await canvas.screenshot()).equals(firstFrame)).toBe(false);
});

test('switches and pauses the Beacon animation', async ({ page }) => {
  await page.goto(`./#${getComponentUrl('PixiSpine')}`, { waitUntil: 'networkidle' });
  const canvas = page.locator('.view-main pixi-canvas canvas');
  const hover = page.getByRole('button', { name: 'Hover', exact: true });
  const scan = page.getByRole('button', { name: 'Scan', exact: true });
  const pause = page.getByRole('button', { name: 'Pause', exact: true });
  await expect(hover).toHaveAttribute('aria-pressed', 'true');
  await scan.click();
  await expect(scan).toHaveAttribute('aria-pressed', 'true');
  await expect(hover).toHaveAttribute('aria-pressed', 'false');
  const active = await canvas.screenshot();
  await expect.poll(async () => (await canvas.screenshot()).equals(active)).toBe(false);
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await canvas.screenshot()).equals(await canvas.screenshot())).toBe(true);
});
