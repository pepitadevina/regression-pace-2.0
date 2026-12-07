import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';

// CATATAN: pakai periode Jan-Feb yang diasumsikan kosong. Kalau nanti ada data di bulan itu, ganti periodenya.
test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  const tahun = new Date().getFullYear();

  await login(page, 'spv');

  const widget = page
    .locator('div')
    .filter({ has: page.getByText('Detail Unit CMB', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .last();

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  // pilih periode kosong: Jan - Feb
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Jan', exact: true }).click();
  await page.getByRole('button', { name: 'Feb', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - Feb ${tahun}` })).toBeVisible();
  await page.waitForTimeout(2000);

  // area grafik menampilkan pesan kosong
  await expect(widget.getByText(/Tidak Ada Data Grafik/i)).toBeVisible();

  // tabel menampilkan pesan kosong, bukan data unit
  await expect(widget.getByText(/Tidak ada data untuk CMB/i)).toBeVisible();

  const isiTabel = ((await widget.locator('table').innerText()) ?? '').replace(/\s+/g, ' ').trim();
  console.log('ISI TABEL SAAT KOSONG:', isiTabel);
});