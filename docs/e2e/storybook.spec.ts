import { expect, test } from '@playwright/test';

type StoryIndex = {
  entries: Record<string, { id: string; title: string; type: string }>;
};

for (const category of [
  'Components',
  'Contexts',
  'Effects',
  'Filters',
  'Graphics',
  'Helpers',
  'Types',
]) {
  test(`renders the ${category} stories`, async ({ page, request }) => {
    test.setTimeout(60_000);
    const index = await request.get('./index.json');
    await expect(index).toBeOK();
    const { entries } = (await index.json()) as StoryIndex;
    const stories = Object.values(entries).filter((entry) => {
      return entry.type === 'story' && entry.title === category;
    });
    expect(stories.length).toBeGreaterThan(0);

    const errors: string[] = [];
    page.on('pageerror', (error) => {
      return errors.push(error.message);
    });
    for (const story of stories) {
      await test.step(story.id, async () => {
        await page.goto(`./iframe.html?id=${story.id}&viewMode=story`);
        await expect(
          page.locator('#storybook-root pixi-canvas canvas'),
        ).toBeVisible();
        expect(errors).toEqual([]);
      });
    }
  });
}

test('opens a canvas story in the manager', async ({ page }) => {
  await page.goto('./?path=/story/components--pixi-canvas');
  await expect(
    page
      .frameLocator('#storybook-preview-iframe')
      .locator('pixi-canvas canvas'),
  ).toBeVisible();
});
