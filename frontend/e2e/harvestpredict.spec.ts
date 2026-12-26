import { expect, test } from '@playwright/test';

test('HarvestPredict end-to-end forecast, persistence, validation, deletion, and responsive UI', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'HarvestPredict' })).toBeVisible();

  await page.getByLabel('Crop').selectOption('Corn');
  await page.getByLabel('Area (ha)').fill('40');
  await page.getByLabel('NDVI Mean (0 - 1)').fill('0.82');
  await page.getByRole('button', { name: 'Generate Yield Forecast' }).click();

  await expect(page.getByRole('status')).toContainText('Forecast complete for Corn:');
  const firstRow = page.locator('tbody tr').first();
  await expect(firstRow).toContainText('Corn');
  await expect(firstRow).toContainText('40');

  await page.reload();
  await expect(page.locator('tbody tr').first()).toContainText('Corn');
  await expect(page.locator('tbody tr').first()).toContainText('40');
  await page.screenshot({ path: '../test-results/harvestpredict-desktop.png', fullPage: true });

  await page.getByLabel('NDVI Mean (0 - 1)').fill('1.5');
  await page.getByRole('button', { name: 'Generate Yield Forecast' }).click();
  await expect(page.getByRole('alert')).toBeVisible();

  await page.setViewportSize({ width: 768, height: 1024 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);

  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: '../test-results/harvestpredict-mobile.png', fullPage: true });
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(hasOverflow).toBe(false);

  await page.locator('tbody tr').first().getByRole('button', { name: 'Delete' }).click();
  await page.reload();
  await expect(page.getByText('No scenarios recorded yet.')).toBeVisible();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors.filter((e) => !e.includes('422'))).toEqual([]);
});
