import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: '1 bulan terakhir' }).click();

  const namaBulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulanIni = namaBulan[sekarang.getMonth()];

  await expect(page.getByRole('button', { name: `Periode ${bulanIni} ${tahun}`, exact: true })).toBeVisible();
});