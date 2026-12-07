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

  test.skip(bulanIni < 5, 'Januari-Mei: 6 bulan terakhir melewati pergantian tahun');

  const awal = namaBulan[bulanIni - 5];
  const akhir = namaBulan[bulanIni];

  await login(page, 'spv');
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: '6 bulan terakhir' }).click();

  await expect(page.getByRole('button', { name: `Periode ${awal} ${tahun} - ${akhir} ${tahun}`, exact: true })).toBeVisible();
});