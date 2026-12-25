import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';
import type {
  PixiCanvas,
  PixiSprite,
  PixiTilingSprite,
} from '@mcastiello/pixi-web-components';
import { getComponentUrl, getPageFilename, pageNames } from '../src/pages';

const animatedPages = [
  'AlphaFilter',
  'BrightnessEffect',
  'Index',
  'PixiAnimatedSprite',
  'PixiParticles',
  'PixiRenderTexture',
  'PixiTilingSprite',
  'PixiTween',
  'UseAnimatedEffect',
  'UseAnimatedProgress',
  'UseTweenAnimation',
];

for (const name of pageNames) {
  const markup = readFileSync(
    new URL(`../src/views/pages/${getPageFilename(name)}`, import.meta.url),
    'utf8',
  );
  if (!markup.includes('data-demo=')) {
    continue;
  }

  test(`${name} renders its canvas examples and code`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => {
      return errors.push(error.message);
    });
    page.on('response', (response) => {
      if (
        response.status() >= 400 &&
        new URL(response.url()).pathname.startsWith('/pixi-web-components/')
      ) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(`./#${getComponentUrl(name)}`);
    const content = page.locator('.view-main');
    const canvases = content.locator('pixi-canvas canvas');
    await expect(canvases).toHaveCount(
      [...markup.matchAll(/data-demo=/g)].length,
    );
    for (const canvas of await canvases.all()) {
      await expect(canvas).toBeVisible();
      await expect
        .poll(() => {
          return canvas.evaluate((element) => {
            return element.width * element.height;
          });
        })
        .toBeGreaterThan(0);
    }
    await expect(content.locator('pre').first()).toContainText('import');
    const snippets = content.locator('code[data-code$="-example.js"]');
    await expect(snippets).toHaveCount(
      [...markup.matchAll(/data-code="[^"]+-example\.js"/g)].length,
    );
    for (const snippet of await snippets.all()) {
      await expect(snippet).toContainText('<pixi-canvas');
    }
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
}

/** Checks that each loaded background layer covers the rendered canvas. */
async function expectTilingLayersToFillCanvas(
  canvas: Locator,
  layerCount: number,
) {
  const expectedLayer = {
    widthDifference: 0,
    heightDifference: 0,
    loaded: true,
  };
  await expect
    .poll(() => {
      return canvas.evaluate((node) => {
        const { view } = node as PixiCanvas;
        const layers = node.querySelectorAll('pixi-tiling-sprite');
        return Array.from(layers, (layer) => {
          const { element } = layer as PixiTilingSprite;
          return {
            widthDifference: element.width - view.width,
            heightDifference: element.height - view.height,
            loaded: element.texture.width > 1,
          };
        });
      });
    })
    .toEqual(Array(layerCount).fill(expectedLayer));
}

const tilingDemos = [
  { pageName: 'PixiSprite', demo: 'pixi-sprite-example', layerCount: 1 },
  { pageName: 'PixiCanvas', demo: 'pixi-canvas-example', layerCount: 2 },
];

for (const { pageName, demo, layerCount } of tilingDemos) {
  test(`${pageName} repeats its background textures across the canvas`, async ({
    page,
  }) => {
    await page.goto(`./#${getComponentUrl(pageName)}`);
    const canvas = page.locator(`[data-demo="${demo}"] pixi-canvas`);
    const view = canvas.locator('canvas');
    await expect(view).toBeVisible();
    await expectTilingLayersToFillCanvas(canvas, layerCount);

    if (pageName === 'PixiCanvas') {
      const tiles = canvas.locator('pixi-tiling-sprite');
      const readOffsets = () => {
        return tiles.evaluateAll((layers) => {
          return layers.map((layer) => {
            return (layer as PixiTilingSprite).element.tilePosition.x;
          });
        });
      };
      const initialOffsets = await readOffsets();
      await expect
        .poll(async () => {
          const offsets = await readOffsets();
          return offsets.filter((offset, index) => {
            return offset !== initialOffsets[index];
          }).length;
        })
        .toBe(layerCount);
    }

    const initialWidth = await view.evaluate((element) => {
      return (element as HTMLCanvasElement).width;
    });
    await page.setViewportSize({ width: 1500, height: 900 });
    await expect
      .poll(() => {
        return view.evaluate((element) => {
          return (element as HTMLCanvasElement).width;
        });
      })
      .toBeGreaterThan(initialWidth);
    await expectTilingLayersToFillCanvas(canvas, layerCount);
  });
}

const flybyFilterPages = new Set(['AlphaFilter', 'BrightnessEffect']);

for (const name of animatedPages) {
  test(`${name} advances between rendered frames`, async ({ page }) => {
    await page.goto(`./#${getComponentUrl(name)}`, {
      waitUntil: 'networkidle',
    });
    const canvas = page.locator('.view-main pixi-canvas canvas').first();
    await expect(canvas).toBeVisible();
    if (flybyFilterPages.has(name)) {
      // The sprite starts off-screen, so the first frames only show the static
      // background.
      const ship = page.locator('.view-main pixi-canvas pixi-sprite').first();
      await expect
        .poll(
          () => {
            return ship.evaluate((node) => {
              return (node as PixiSprite).element.x;
            });
          },
          { timeout: 15_000 },
        )
        .toBeGreaterThanOrEqual(0);
    }
    const first = await canvas.screenshot();
    await expect
      .poll(async () => {
        return (await canvas.screenshot()).equals(first);
      })
      .toBe(false);
  });
}

test('loads the shared logo in the navbar and introduction', async ({
  page,
}) => {
  await page.goto('./');
  const navbarLogo = page
    .getByRole('link', { name: 'Documentation home' })
    .locator('img');
  const introLogo = page.getByRole('img', { name: 'Pixi Web Components' });
  const logoUrl = new URL('./static/assets/pixi-web-components.svg', page.url())
    .href;

  for (const logo of [navbarLogo, introLogo]) {
    await expect(logo).toBeVisible();
    await expect(logo).toHaveJSProperty('src', logoUrl);
    await expect
      .poll(() => {
        return logo.evaluate((image) => {
          return (image as HTMLImageElement).naturalWidth;
        });
      })
      .toBeGreaterThan(0);
  }

  await page
    .locator('.view-main')
    .getByRole('link', { name: 'PixiCanvas', exact: true })
    .click();
  await expect(navbarLogo).toBeVisible();
  await expect(navbarLogo).toHaveJSProperty('src', logoUrl);
});

test('loads the starter snippet and opens the canvas reference', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page.locator('.view-main pre').first()).toContainText(
    'initialiseTags',
  );
  await page
    .locator('.view-main')
    .getByRole('link', { name: 'PixiCanvas', exact: true })
    .click();
  await expect(page).toHaveURL(/#\/index\/components\/pixicanvas\/$/);
  await expect(
    page.getByText('Event Callbacks', { exact: true }),
  ).toBeVisible();
});

test('applies styles when the scene element changes CSS class', async ({
  page,
}) => {
  await page.goto(`./#${getComponentUrl('PixiSprite')}`, {
    waitUntil: 'networkidle',
  });
  const canvas = page.locator('[data-demo="pixi-css-example"] canvas');
  await expect(canvas).toBeVisible();
  const firstFrame = await canvas.screenshot();
  await page.getByRole('button', { name: 'Toggle ship style' }).click();
  await expect
    .poll(async () => {
      return (await canvas.screenshot()).equals(firstFrame);
    })
    .toBe(false);
});

test('switches and pauses the Beacon animation', async ({ page }) => {
  await page.goto(`./#${getComponentUrl('PixiSpine')}`, {
    waitUntil: 'networkidle',
  });
  const canvas = page.locator('.view-main pixi-canvas canvas');
  const hover = page.getByRole('button', { name: 'Hover', exact: true });
  const scan = page.getByRole('button', { name: 'Scan', exact: true });
  const pause = page.getByRole('button', { name: 'Pause', exact: true });
  await expect(hover).toHaveAttribute('aria-pressed', 'true');
  await scan.click();
  await expect(scan).toHaveAttribute('aria-pressed', 'true');
  await expect(hover).toHaveAttribute('aria-pressed', 'false');
  const active = await canvas.screenshot();
  await expect
    .poll(async () => {
      return (await canvas.screenshot()).equals(active);
    })
    .toBe(false);
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(async () => {
      return (await canvas.screenshot()).equals(await canvas.screenshot());
    })
    .toBe(true);
});

test('draws and clears strokes from the path example template', async ({
  page,
}) => {
  await page.goto('./#' + getComponentUrl('Path'));
  const demo = page.locator('[data-demo="draw-path-example"]');
  const view = demo.locator('canvas');
  await view.scrollIntoViewIfNeeded();
  const bounds = (await view.boundingBox())!;
  const x = bounds.x + 30;
  const y = bounds.y + 30;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 80, y + 40);
  await page.mouse.up();

  const stroke = demo.locator('pixi-graphics pixi-path');
  await expect(stroke).toHaveCount(1);
  await expect(stroke.locator('pixi-point')).toHaveCount(2);
  await demo.getByRole('button', { name: 'Clear' }).click();
  await expect(stroke).toHaveCount(0);
});
