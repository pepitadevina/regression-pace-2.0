import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'analyst');

  // menu "Inbox" ada di sidebar (link href /inbox)
  const menu = page.locator('a[href="/inbox"]');
  await expect(menu).toBeVisible();

  // buka halaman inbox-nya
  await page.goto('/inbox');
  await expect(page).toHaveURL(/\/inbox(?!-)/, { timeout: 15000 });

  // tidak ada tab "Data Pengajuan" (langsung inbox)
  await expect(page.getByRole('button', { name: 'Data Pengajuan' })).toHaveCount(0);
});