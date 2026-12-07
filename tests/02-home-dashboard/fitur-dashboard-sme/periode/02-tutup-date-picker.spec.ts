import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');
  await expect(page.getByRole('button', { name: 'Commercial' })).toHaveClass(/bg-\[#0F5C5F\]/);
  await expect(page.getByRole('button', { name: 'SME' })).not.toHaveClass(/bg-\[#0F5C5F\]/);

  await page.getByRole('button', { name: /^Periode/ }).click();
  await expect(page.getByRole('button', { name: 'Terapkan' })).toBeVisible();
  await page.locator('.fixed.inset-0').click();

    // panel harus sudah tertutup
  await expect(page.getByRole('button', { name: 'Terapkan' })).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Reset' })).not.toBeVisible();

  // periode tetap default
  const namaBulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulanIni = namaBulan[sekarang.getMonth()];
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - ${bulanIni} ${tahun}` })).toBeVisible();
});