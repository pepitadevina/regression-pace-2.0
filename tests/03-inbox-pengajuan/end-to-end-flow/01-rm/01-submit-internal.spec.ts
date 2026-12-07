import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(150000);
  await login(page, 'rm');

  const nik = String(Date.now());                 // 13 digit, unik
  const nama = `QA Auto ${nik}`;
  const kpNama = `KP ${nik}`;
  const kpNik = (nik + '000').slice(0, 16);        // 16 digit
  const kpJabatan = 'Pengurus';                    // sesuai jawaban Pengurus = Ya

  await page.getByRole('link', { name: 'Inbox Pengajuan Inbox' }).click();
  await page.getByRole('button', { name: 'Tambah Data' }).click();
  await page.getByRole('textbox', { name: 'Masukan NIK / NIB' }).fill(nik);
  await page.locator('app-select-text').filter({ hasText: 'Jenis Debitur / Calon Debitur' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'PT' }).click();
  await page.getByRole('textbox', { name: 'Masukan Nama Debitur / Calon' }).fill(nama);
  await page.locator('app-select-text').filter({ hasText: 'Sumber Rekening Koran --' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Rekening BNI (Internal)' }).click();
  await page.getByPlaceholder('Periode Awal').fill('2025-01');
  await page.getByPlaceholder('Periode Akhir').fill('2025-12');
  await page.getByRole('button', { name: 'Buat Pengajuan' }).click();

  // --- Key Person (data random, tanpa bank/norek) ---
  await page.getByRole('button', { name: 'Tambah Data Key Person,' }).click();
  await page.locator('#nama').fill(kpNama);
  await page.getByTitle('Tambah Data Key Person,').locator('#nik').fill(kpNik);
  await page.locator('#namaJabatan').fill(kpJabatan);
  await page.locator('app-select-text').filter({ hasText: 'Key Person Pilih' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Tidak' }).click();
  await page.locator('app-select-text').filter({ hasText: 'Pengurus Pilih' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Ya' }).click();
  await page.locator('app-select-text').filter({ hasText: 'Pemegang Saham Pilih' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Tidak' }).click();
  await page.getByRole('button', { name: 'Tambah', exact: true }).click();

  // --- Rekening Internal ---
  await page.getByRole('button', { name: 'Tambah Rekening' }).click();
  await page.getByRole('textbox', { name: 'Masukkan nomor CIF Bank BNI' }).fill('9202255445');
  await page.getByRole('button', { name: 'Cek Rekening' }).click();
  await page.getByRole('row', { name: /00000000227796683/ }).getByLabel('Select row').check();
  await page.getByRole('button', { name: 'Tambah', exact: true }).click();

  // --- Simpan draft lalu Submit ke sistem ---
  await page.getByRole('button', { name: 'Simpan' }).click();
  await page.getByRole('button', { name: 'Ya' }).click();
  await page.getByRole('button', { name: 'Ya' }).click();
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.getByRole('textbox', { name: 'Masukkan Catatan' }).fill('RM submit pengajuan internal');
  await page.getByRole('button', { name: 'Submit' }).nth(1).click();

  // ================= VERIFIKASI =================
  const now = new Date();
  const tglHariIni = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // 1. Muncul di Monitoring dengan nama, NIK, timestamp hari ini
  await page.getByRole('link', { name: /Monitoring/ }).click();
  await expect(page).toHaveURL(/monitoring/, { timeout: 30000 });
  const barisMonitoring = page.getByRole('row').filter({ hasText: nik });
  await expect(barisMonitoring).toBeVisible({ timeout: 15000 });
  await expect(barisMonitoring).toContainText(nama);
  await expect(barisMonitoring).toContainText(tglHariIni);

  // 2. TIDAK muncul di Inbox Pengajuan tab Data Pengajuan (itu khusus save as draft)
  await page.goto('/inbox-pengajuan');
  await expect(page).toHaveURL(/inbox-pengajuan/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Data Pengajuan' }).click();

  // buka panel filter dulu, lalu cari berdasarkan nama
  await page.getByRole('button', { name: 'Filter Expand/Collapse Icon' }).click();
  await page.getByRole('textbox', { name: 'Masukkan nama debitur / calon' }).fill(nama);
  await page.getByRole('button', { name: 'Cari Data' }).click();
  await page.waitForTimeout(1000);

  // NIK unik ini tidak boleh muncul (kalau muncul, berarti nyangkut jadi draft)
  await expect(page.getByText(nik)).toHaveCount(0);
});