import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'user-support');

  // menu "Data Pengajuan" (link dengan href /pengajuan)
  const menu = page.locator('a[href="/pengajuan"]');
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page).toHaveURL(/\/pengajuan/, { timeout: 15000 });

  // tidak ada tab (langsung data pengajuan, tanpa tab Inbox)
  await expect(page.getByRole('button', { name: 'Inbox', exact: true })).toHaveCount(0);
});