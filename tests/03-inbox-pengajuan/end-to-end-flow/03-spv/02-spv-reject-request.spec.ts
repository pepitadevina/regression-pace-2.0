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
  await page.waitForLoadState('networkidle').catch(() => {});

  // proses pengajuan hasil analyst-approve (Approval Supervisor PACE)
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Approval Supervisor PACE' });
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Approval Supervisor PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan berstatus Approval Supervisor PACE di inbox SPV');

  // buka detail, tangkap id
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });
  const id = page.url().match(/view-inbox\/(\d+)/)?.[1];
  console.log('ID PENGAJUAN:', id);
  expect(id, 'id pengajuan tidak terbaca dari URL').toBeTruthy();

  // buka tab Approval, tunggu form siap
  await expect(page.getByRole('button', { name: 'Approval' })).toBeEnabled({ timeout: 30000 });
  await page.getByRole('button', { name: 'Approval' }).click();
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).waitFor({ state: 'visible', timeout: 30000 });

  // pilih status Reject Request (opsi ini selalu muncul, tanpa loop)
  await page.locator('app-select-text').filter({ hasText: 'Masukkan status' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Reject Request' }).click();

  // komentar wajib lalu submit
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('spv reject request');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  await expect(page.getByText(/berhasil dikirim/i).first()).toBeVisible({ timeout: 10000 });
  await page.goto(`/monitoring/detail/${id}`);
  await page.getByRole('button', { name: 'History Pengajuan' }).click();
  await expect(page.getByText('Reject PACE').first()).toBeVisible({ timeout: 15000 });
});