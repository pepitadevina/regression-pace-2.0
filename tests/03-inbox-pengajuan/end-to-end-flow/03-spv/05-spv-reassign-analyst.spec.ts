import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(120000);
  await login(page, 'spv');

  // buka Inbox Pengajuan, tab Data Pengajuan
  await page.goto('/inbox-pengajuan');
  await expect(page).toHaveURL(/inbox-pengajuan/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Data Pengajuan', exact: true }).click();
  await page.waitForLoadState('networkidle').catch(() => {});

  // hanya pengajuan berstatus Adjusting Analis PACE yang bisa di-reassign
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Adjusting Analis PACE' });
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Adjusting Analis PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan berstatus Adjusting Analis PACE untuk di-reassign');

  // buka detail, tangkap id
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/pengajuan-detail\/\d+/, { timeout: 30000 });
  const id = page.url().match(/pengajuan-detail\/(\d+)/)?.[1];
  console.log('ID PENGAJUAN:', id);
  expect(id, 'id pengajuan tidak terbaca dari URL').toBeTruthy();

  // buka tab Reassign (hanya muncul kalau status di analis)
  await page.getByRole('button', { name: 'Reassign' }).click();

  // pilih analis baru (Arif) + komentar wajib
  await page.locator('select').selectOption('1575');
  await page.getByRole('textbox', { name: 'Silahkan masukan komentar' }).fill('reassign to arif');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  await page.goto(`/pengajuan/pengajuan-detail/${id}`);
  await page.getByRole('button', { name: 'History Pengajuan' }).click();
  await expect(page.getByText(/Arif/i).first()).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/reassign to arif/i).first()).toBeVisible({ timeout: 15000 });
});