import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(120000);
  await login(page, 'spv');

  // buka Inbox Pengajuan, tab Inbox
  await page.goto('/inbox-pengajuan');
  await expect(page).toHaveURL(/inbox-pengajuan/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  await page.waitForTimeout(1500);

  // hanya proses pengajuan hasil analyst-approve (status "Approval Supervisor PACE")
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Approval Supervisor PACE' });
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Approval Supervisor PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan berstatus Approval Supervisor PACE di inbox SPV');

  // buka detail, tangkap id pengajuan dari URL
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });
  const id = page.url().match(/view-inbox\/(\d+)/)?.[1];
  console.log('ID PENGAJUAN:', id);
  expect(id, 'id pengajuan tidak terbaca dari URL').toBeTruthy();

  // tab Approval: Send Result, komentar wajib (keterangan opsional dilewati)
  await page.getByRole('button', { name: 'Approval' }).click();
  await page.locator('app-select-text').filter({ hasText: 'Masukkan status' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Send Result' }).click();
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('spv ok');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  // 1. toast sukses
  await expect(page.getByText(/berhasil dikirim/i).first()).toBeVisible({ timeout: 10000 });

  // 2. status akhir di Monitoring (by id) = RM Verification
  await page.goto(`/monitoring/detail/${id}`);
  await page.waitForTimeout(1500);
  await expect(page.getByText('RM Verification').first()).toBeVisible({ timeout: 15000 });
});