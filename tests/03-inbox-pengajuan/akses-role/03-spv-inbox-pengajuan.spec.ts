import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');

  // menu "Inbox Pengajuan" muncul di sidebar dan bisa diklik
  const menu = page.getByRole('link', { name: /Inbox Pengajuan/ });
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page).toHaveURL(/inbox-pengajuan/);

  // tersedia 2 tab: Data Pengajuan dan Inbox
  await expect(page.getByRole('button', { name: 'Data Pengajuan' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Inbox', exact: true })).toBeVisible();
});