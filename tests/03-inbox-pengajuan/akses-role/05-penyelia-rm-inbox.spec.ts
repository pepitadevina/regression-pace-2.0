import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'penyelia-rm');

  // menu "Inbox" (link dengan href /inbox)
  const menu = page.locator('a[href="/inbox"]');
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page).toHaveURL(/\/inbox(?!-)/, { timeout: 15000 });

  // tidak ada tab "Data Pengajuan" (langsung inbox)
  await expect(page.getByRole('button', { name: 'Data Pengajuan' })).toHaveCount(0);
});