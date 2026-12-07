import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(120000);
  await login(page, 'rm');

  const nik = String(Date.now());
  const nama = `QA Auto ${nik}`;

  // form pertama (data unik supaya lolos ke form kedua)
  await page.getByRole('link', { name: 'Inbox Pengajuan Inbox' }).click();
  await page.getByRole('button', { name: 'Tambah Data' }).click();
  await page.getByRole('textbox', { name: 'Masukan NIK / NIB' }).fill(nik);
  await page.locator('app-select-text').filter({ hasText: 'Jenis Debitur / Calon Debitur' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'PT', exact: true }).click();
  await page.getByRole('textbox', { name: 'Masukan Nama Debitur / Calon' }).fill(nama);
  await page.locator('app-select-text').filter({ hasText: 'Sumber Rekening Koran --' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Rekening BNI (Internal)' }).click();
  await page.getByPlaceholder('Periode Awal').fill('2025-01');
  await page.getByPlaceholder('Periode Akhir').fill('2025-12');
  await page.getByRole('button', { name: 'Buat Pengajuan' }).click();

  // popup Key Person: semua dijawab TIDAK
  await page.getByRole('button', { name: 'Tambah Data Key Person,' }).click();
  await page.locator('#nama').fill('Lisa');
  await page.getByTitle('Tambah Data Key Person,').locator('#nik').fill('9198293002839283');
  await page.locator('#namaJabatan').fill('PIC');
  await page.locator('app-select-text').filter({ hasText: 'Key Person Pilih' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Tidak' }).click();
  await page.locator('app-select-text').filter({ hasText: 'Pengurus Pilih' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Tidak' }).click();
  await page.locator('app-select-text').filter({ hasText: 'Pemegang Saham Pilih' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Tidak' }).click();

  // klik Tambah → harus ditolak
  await page.getByRole('button', { name: 'Tambah', exact: true }).click();

  // toast penolakan muncul
  await expect(page.getByText(/Salah satu dari Key Person/i).first()).toBeVisible({ timeout: 10000 });
});