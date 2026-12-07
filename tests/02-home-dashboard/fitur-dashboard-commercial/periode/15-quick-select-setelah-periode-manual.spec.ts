import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);

  const namaBulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulanIni = sekarang.getMonth();

  test.skip(bulanIni < 2, 'Januari/Februari: 3 bulan terakhir melewati pergantian tahun');

  const awal = namaBulan[bulanIni - 2];
  const akhir = namaBulan[bulanIni];

  await login(page, 'spv');

  // pilih periode manual dulu: Jan - Feb
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Jan', exact: true }).click();
  await page.getByRole('button', { name: 'Feb', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - Feb ${tahun}`, exact: true })).toBeVisible();

  // lalu pilih quick select 3 bulan terakhir
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: '3 bulan terakhir' }).click();

  await expect(page.getByRole('button', { name: `Periode ${awal} ${tahun} - ${akhir} ${tahun}`, exact: true })).toBeVisible();
});