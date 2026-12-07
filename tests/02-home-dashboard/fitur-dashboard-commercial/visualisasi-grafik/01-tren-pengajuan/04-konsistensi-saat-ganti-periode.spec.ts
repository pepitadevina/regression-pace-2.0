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

  await grafik.scrollIntoViewIfNeeded();

  // Fungsi kecil: baca semua tulisan bulan di bawah grafik
  const bacaBulan = async () =>
    (await labelBulan.allTextContents()).map(t => t.trim()).filter(t => t !== '');

  // ---------- Periode 1: Agu - Nov ----------
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Agu', exact: true }).click();
  await page.getByRole('button', { name: 'Nov', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Agu ${tahun} - Nov ${tahun}` })).toBeVisible();

  await expect.poll(async () => (await bacaBulan()).length).toBe(4);
  const bulanPeriode1 = await bacaBulan();
  const jumlahTitik1 = await titik.count();
  console.log('PERIODE 1:', bulanPeriode1, '| titik:', jumlahTitik1);

  // ---------- Periode 2: Mar - Jun ----------
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Mar', exact: true }).click();
  await page.getByRole('button', { name: 'Jun', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Mar ${tahun} - Jun ${tahun}` })).toBeVisible();

  await expect.poll(async () => (await bacaBulan()).length).toBe(4);
  await expect.poll(async () => (await bacaBulan()).join(',')).not.toBe(bulanPeriode1.join(','));

  const bulanPeriode2 = await bacaBulan();
  const jumlahTitik2 = await titik.count();
  console.log('PERIODE 2:', bulanPeriode2, '| titik:', jumlahTitik2);

  // ---------- Pengecekan ----------
  // 1. Grafik benar-benar berubah mengikuti periode baru
  expect(bulanPeriode2).not.toEqual(bulanPeriode1);
  // 2. Jumlah bulan = 4 di kedua periode
  expect(bulanPeriode1).toHaveLength(4);
    expect(bulanPeriode2).toHaveLength(4);
  // 3. Titik persen ikut berubah bersamaan dengan bulan
  expect(jumlahTitik2).toBe(jumlahTitik1);
});