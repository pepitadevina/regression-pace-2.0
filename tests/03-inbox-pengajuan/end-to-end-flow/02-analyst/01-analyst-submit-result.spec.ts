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

  // tunggu tabel termuat (baris pertama muncul); kalau benar-benar kosong, lanjut dengan 0
  await page.locator('tbody tr').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});

  const inbox = () => page.locator('tbody tr');
  const jumlah = await inbox().count();
  console.log('JUMLAH BARIS INBOX:', jumlah);
  test.skip(jumlah === 0, 'Inbox analyst kosong, tidak ada pengajuan untuk diproses');

  // ambil pengajuan pertama
  const barisPertama = inbox().first();
  console.log('MEMPROSES PENGAJUAN:', (await barisPertama.innerText()).replace(/\s+/g, ' ').trim());
  const tombolDetail = barisPertama.getByRole('button').first();
  await tombolDetail.scrollIntoViewIfNeeded();
  await tombolDetail.click();

  // buka tab Approval
  await page.getByRole('button', { name: 'REKENING INTERNAL' }).click();
  await page.getByRole('button', { name: 'Approval' }).click();

  // isi form approval: Submit Result + assign ke SPV (Alex). Keterangan opsional, dilewati.
  await page.locator('ng-select').filter({ hasText: 'Masukkan status' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Submit Result' }).click();
  await page.locator('ng-select').filter({ hasText: 'Pilih assign' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Alex Ferdinand Gunawan' }).click();

  // komentar lalu submit
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('Analyst melakukan submit result');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  // 1. toast sukses submit
  await expect(page.getByText(/Data berhasil dikirim/i).first()).toBeVisible({ timeout: 10000 });

  // 2. otomatis redirect ke /inbox (tanda terkirim)
  await page.waitForURL(/\/inbox(?!-)/, { timeout: 30000 });
  await page.waitForTimeout(1500);

  // 3. pengajuan berkurang dari inbox (sudah diteruskan ke SPV)
  const jumlahSesudah = await inbox().count();
  console.log('JUMLAH INBOX SEBELUM:', jumlah, '| SESUDAH:', jumlahSesudah);
  expect(jumlahSesudah, 'pengajuan tidak berkurang dari inbox').toBeLessThan(jumlah);
});