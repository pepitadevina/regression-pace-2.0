import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(120000);
  await login(page, 'analyst');

  // buka Inbox
  await page.goto('/inbox');
  await expect(page).toHaveURL(/\/inbox(?!-)/, { timeout: 30000 });

  // tunggu tabel termuat (baris pertama muncul); kalau kosong, lanjut dengan 0
  await page.locator('tbody tr').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const inbox = () => page.locator('tbody tr');
  const jumlah = await inbox().count();
  console.log('JUMLAH BARIS INBOX:', jumlah);
  test.skip(jumlah === 0, 'Inbox analyst kosong, tidak ada pengajuan untuk diproses');

  // buka detail pertama
  const tombolDetail = inbox().first().getByRole('button').first();
  await tombolDetail.scrollIntoViewIfNeeded();
  await tombolDetail.click();

  // tab Approval
  await page.getByRole('button', { name: 'REKENING INTERNAL' }).click();
  await page.getByRole('button', { name: 'Approval' }).click();

  // Submit Result + assign ke SPV (Alex). Keterangan opsional dilewati.
  await page.locator('app-select-text').filter({ hasText: 'Masukkan status' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Submit Result' }).click();
  await page.locator('ng-select').filter({ hasText: 'Pilih assign' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Alex Ferdinand Gunawan' }).click();

  // komentar lalu submit
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('analyst ok');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  await expect(page.getByText(/berhasil dikirim/i).first()).toBeVisible({ timeout: 10000 });
  await page.waitForURL(/\/inbox(?!-)/, { timeout: 30000 });
  await page.locator('tbody tr').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlahSesudah = await inbox().count();
  console.log('SEBELUM:', jumlah, '| SESUDAH:', jumlahSesudah);
  expect(jumlahSesudah, 'pengajuan tidak berkurang dari inbox').toBeLessThan(jumlah);
});