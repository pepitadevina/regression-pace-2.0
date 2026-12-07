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
    .filter({ has: page.getByText('Periode Pengajuan per Tahun', { exact: true }) })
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

  // grafik tetap tampil
  await expect(widget).toBeVisible();

  // semua angka di atas batang = 0
  const angka = (await widget.locator('.apexcharts-datalabel').allTextContents())
    .map((t) => t.trim())
    .filter((t) => t !== '');
  console.log('ANGKA DI BAR CHART:', angka);
  expect(angka.length, 'tidak ada angka datalabel yang terbaca').toBeGreaterThan(0);
  expect(angka.every((a) => a === '0'), `masih ada angka bukan 0: ${angka.join(', ')}`).toBe(true);
});