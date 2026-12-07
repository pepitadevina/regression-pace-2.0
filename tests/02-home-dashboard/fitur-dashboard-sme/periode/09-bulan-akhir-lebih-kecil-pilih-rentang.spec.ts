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

  test.skip(bulanIni < 2, 'Januari/Februari: belum ada 2 bulan sebelum bulan berjalan');

  const awal = namaBulan[bulanIni - 2];
  const akhir = namaBulan[bulanIni - 1];
  const ketiga = namaBulan[bulanIni];

  await login(page, 'spv');
  await expect(page.getByRole('button', { name: 'Commercial' })).toHaveClass(/bg-\[#0F5C5F\]/);
  await expect(page.getByRole('button', { name: 'SME' })).not.toHaveClass(/bg-\[#0F5C5F\]/);

  await page.getByRole('button', { name: /^Periode/ }).click();

  await page.getByRole('button', { name: akhir, exact: true }).click();
  await page.getByRole('button', { name: awal, exact: true }).click();
  await page.getByRole('button', { name: ketiga, exact: true }).click();

  const terpilih = /bg-\[#1B4D7E\]/;
  await expect(page.getByRole('button', { name: awal, exact: true })).toHaveClass(terpilih);
  await expect(page.getByRole('button', { name: ketiga, exact: true })).toHaveClass(terpilih);
  await expect(page.getByRole('button', { name: akhir, exact: true })).not.toHaveClass(terpilih);

  await page.getByRole('button', { name: 'Terapkan' }).click();

  await expect(page.getByRole('button', { name: `Periode ${awal} ${tahun} - ${ketiga} ${tahun}` })).toBeVisible();
});