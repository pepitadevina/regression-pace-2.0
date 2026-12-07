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
  const terpilih = /bg-\[#1B4D7E\]/;

  test.skip(bulanIni === 11, 'Desember: tidak ada bulan yang belum terjadi di tahun ini');

  await login(page, 'spv');
  await expect(page.getByRole('button', { name: 'Commercial' })).toHaveClass(/bg-\[#0F5C5F\]/);
  await expect(page.getByRole('button', { name: 'SME' })).not.toHaveClass(/bg-\[#0F5C5F\]/);

  await page.getByRole('button', { name: /^Periode/ }).click();

  for (let i = bulanIni + 1; i < 12; i++) {
    const tombol = page.getByRole('button', { name: namaBulan[i], exact: true });
    await expect(tombol).toBeDisabled();
    await tombol.click({ force: true });
    await expect(tombol).not.toHaveClass(terpilih);
  }

  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - ${namaBulan[bulanIni]} ${tahun}` })).toBeVisible();
});