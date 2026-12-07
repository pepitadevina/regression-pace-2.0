import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

// Data SEED yang sudah ada di environment. Harus sama persis dengan record yang ada,
// kalau tidak, toast "already exists" tidak muncul. Sesuaikan kalau perlu.
const SEED = {
  nik: '0000000000040',
  jenis: 'PT',
  nama: 'Kurnia Abadi',
  sumber: 'Rekening BNI (Internal)',
  periodeAwal: '2025-01',
  periodeAkhir: '2025-12',
};

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'rm');

  await page.getByRole('link', { name: 'Inbox Pengajuan Inbox' }).click();
  await page.getByRole('button', { name: 'Tambah Data' }).click();

  // isi form pertama 100% sama dengan data yang sudah ada
  await page.getByRole('textbox', { name: 'Masukan NIK / NIB' }).fill(SEED.nik);
  await page.locator('app-select-text').filter({ hasText: 'Jenis Debitur / Calon Debitur' }).getByRole('combobox').click();
  await page.getByRole('option', { name: SEED.jenis, exact: true }).click();
  await page.getByRole('textbox', { name: 'Masukan Nama Debitur / Calon' }).fill(SEED.nama);
  await page.locator('app-select-text').filter({ hasText: 'Sumber Rekening Koran --' }).getByRole('combobox').click();
  await page.getByRole('option', { name: SEED.sumber }).click();
  await page.getByPlaceholder('Periode Awal').fill(SEED.periodeAwal);
  await page.getByPlaceholder('Periode Akhir').fill(SEED.periodeAkhir);

  await page.getByRole('button', { name: 'Buat Pengajuan' }).click();

  // harus muncul toast penolakan duplikat
  await expect(page.getByText(/Pengajuan already exists/i)).toBeVisible({ timeout: 15000 });
});