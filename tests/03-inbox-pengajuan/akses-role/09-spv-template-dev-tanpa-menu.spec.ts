import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv-template-dev', { tungguDashboard: false });

  // buka dashboard, lalu cek sidebar
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });

  // pastikan sidebar sudah termuat (menu Home pasti ada di semua role)
  await expect(page.locator('a[href="/dashboard"]')).toBeVisible();

  // tidak ada menu inbox / inbox pengajuan / data pengajuan di sidebar
  await expect(page.locator('a[href="/inbox"]')).toHaveCount(0);
  await expect(page.locator('a[href="/inbox-pengajuan"]')).toHaveCount(0);
  await expect(page.locator('a[href="/pengajuan"]')).toHaveCount(0);
});