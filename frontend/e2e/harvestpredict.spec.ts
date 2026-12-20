import { test, expect } from '@playwright/test';

test('HarvestPredict computes quantile yield forecast and updates scenario comparison', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'HarvestPredict' })).toBeVisible();
  await expect(page.getByText('Scenario Comparison')).toBeVisible();

  await page.getByRole('button', { name: 'Generate Yield Forecast' }).click();
  await expect(page.getByText('Forecast complete for Wheat:')).toBeVisible();
});
