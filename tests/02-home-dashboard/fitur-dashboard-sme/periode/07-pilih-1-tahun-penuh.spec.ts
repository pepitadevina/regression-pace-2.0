import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  
  const tahun = new Date().getFullYear();
  const bulanIni = new Date().getMonth();

  test.skip(bulanIni !== 11, 'Jan-Des penuh baru bisa dipilih di bulan Desember');

  await login(page, 'spv');

  // ubah periode dulu supaya beda dari default
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Mar', exact: true }).click();
  await page.getByRole('button', { name: 'Jun', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Mar ${tahun} - Jun ${tahun}`, exact: true })).toBeVisible();

  // pilih 1 tahun penuh
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Jan', exact: true }).click();
  await page.getByRole('button', { name: 'Des', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();

  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - Des ${tahun}`, exact: true })).toBeVisible();

});