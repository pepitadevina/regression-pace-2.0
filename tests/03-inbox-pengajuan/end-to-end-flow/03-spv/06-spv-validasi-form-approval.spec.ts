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

  // ambil satu pengajuan yang bisa di-approve SPV
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Approval Supervisor PACE' });
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Approval Supervisor PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan untuk membuka form approval SPV');

  // buka detail
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });

  // buka tab Approval, tunggu form siap
  await expect(page.getByRole('button', { name: 'Approval' })).toBeEnabled({ timeout: 30000 });
  await page.getByRole('button', { name: 'Approval' }).click();
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).waitFor({ state: 'visible', timeout: 30000 });

  // klik Submit tanpa isi apa pun
  await page.getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI (harus muncul pesan wajib isi) =================
  await expect(page.getByText(/Periksa kembali form/i).first()).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('Status harap di isi')).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('Komentar harap di isi')).toBeVisible({ timeout: 10000 });
});