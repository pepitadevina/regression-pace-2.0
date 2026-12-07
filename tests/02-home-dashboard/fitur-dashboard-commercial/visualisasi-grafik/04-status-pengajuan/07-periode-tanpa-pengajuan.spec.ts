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
    .filter({ has: page.getByText('Status Pengajuan', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .filter({ hasText: 'Total' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  // pilih periode kosong: Jan - Feb
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Jan', exact: true }).click();
  await page.getByRole('button', { name: 'Feb', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - Feb ${tahun}` })).toBeVisible();
  await page.waitForTimeout(2000);

  // angka tengah donut = 0 (menempel "Total" atau "Pengajuan")
  const teks = ((await widget.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  console.log('TEKS WIDGET SAAT KOSONG:', teks);

  const cocok = teks.match(/(?:Total|Pengajuan)\s*(\d+)|(\d+)\s*(?:Total|Pengajuan)/);
  const totalTengah = cocok ? Number(cocok[1] ?? cocok[2]) : NaN;
  expect(Number.isNaN(totalTengah), 'angka tengah donut tidak ditemukan').toBe(false);
  expect(totalTengah, `angka tengah seharusnya 0, tapi ${totalTengah}`).toBe(0);
});