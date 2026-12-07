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
  const akhir = namaBulan[bulanIni];

  test.skip(bulanIni === 0, 'Januari: "Tahun ini" dan "1 bulan terakhir" sama-sama Januari, jadi tidak bisa dibedakan');

  await login(page, 'spv');

  // ubah periode dulu supaya beda dari default
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: '1 bulan terakhir' }).click();
  await expect(page.getByRole('button', { name: `Periode ${akhir} ${tahun}`, exact: true })).toBeVisible();

  // pilih "Tahun ini"
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Tahun ini', exact: true }).click();

  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - ${akhir} ${tahun}`, exact: true })).toBeVisible();
});