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

  await login(page, 'spv');
  await expect(page.getByRole('button', { name: 'Commercial' })).toHaveClass(/bg-\[#0F5C5F\]/);
  await expect(page.getByRole('button', { name: 'SME' })).not.toHaveClass(/bg-\[#0F5C5F\]/);

  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: awal, exact: true }).click();
  await page.getByRole('button', { name: akhir, exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();

  // bukti periode sempat berubah
  await expect(page.getByRole('button', { name: `Periode ${awal} ${tahun} - ${akhir} ${tahun}` })).toBeVisible();

  // refresh halaman
  await page.reload();
  await expect(page.getByText('Selamat datang di Portal PACE 2.0')).toBeVisible({ timeout: 30000 });

  // periode kembali ke default
  await expect(page.getByRole('button', { name: 'Commercial' })).toHaveClass(/bg-\[#0F5C5F\]/);
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - ${namaBulan[bulanIni]} ${tahun}` })).toBeVisible();
});