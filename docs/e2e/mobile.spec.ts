import { devices, expect, test } from '@playwright/test';

test.use(devices['Pixel 7']);

test('opens the mobile menu and navigates to a canvas demo', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Open documentation menu' }).click();
  const menu = page.getByRole('navigation', {
    name: 'Documentation',
    exact: true,
  });
  await menu.getByRole('link', { name: 'Components', exact: true }).click();
  await menu.getByRole('link', { name: 'PixiCanvas', exact: true }).click();
  await expect(page).toHaveURL(/#\/index\/components\/pixicanvas\/$/);
  await expect(page.locator('.view-main canvas')).toBeVisible();
  await expect(menu).toBeHidden();
});
