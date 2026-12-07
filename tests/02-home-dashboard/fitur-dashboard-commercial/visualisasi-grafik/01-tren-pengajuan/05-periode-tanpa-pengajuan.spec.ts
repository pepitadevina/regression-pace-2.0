import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  const tahun = new Date().getFullYear();

  await login(page, 'spv');

  const grafik = page.locator('#apexchartsmain-combo-chart');
  const labelBulan = grafik.locator('.apexcharts-xaxis-label');
  const titik = grafik.locator('.apexcharts-marker');
  const bar = grafik.locator('.apexcharts-bar-area');

  // ---------- Pilih periode kosong: Jan - Feb ----------
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Jan', exact: true }).click();
  await page.getByRole('button', { name: 'Feb', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - Feb ${tahun}` })).toBeVisible();

  // Kasih waktu grafik menggambar ulang
  await page.waitForTimeout(2000);

  // ---------- Pengecekan ----------
  // 1. Grafik tetap tampil (bukan hilang)
  await expect(grafik).toBeVisible();

  // 2. Semua angka di atas titik = 0
  const angka = (await grafik.locator('.apexcharts-datalabel').allTextContents())
    .map(t => t.trim())
    .filter(t => t !== '');
  console.log('ANGKA DI GRAFIK:', angka);
  expect(angka.length).toBeGreaterThan(0);
  expect(angka.every(a => a === '0')).toBe(true);

  // 3. Semua bar setinggi 0
  const tinggiBar = await bar.evaluateAll(els => els.map(e => Number(e.getAttribute('barHeight') ?? 0)));
  console.log('TINGGI TIAP BAR:', tinggiBar);
  expect(tinggiBar.every(t => t === 0)).toBe(true);
});