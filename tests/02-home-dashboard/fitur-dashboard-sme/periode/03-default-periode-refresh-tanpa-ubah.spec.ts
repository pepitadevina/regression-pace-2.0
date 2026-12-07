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

    // refresh halaman
  await page.reload();
  await expect(page.getByText('Selamat datang di Portal PACE 2.0')).toBeVisible({ timeout: 30000 });

  // tab dan periode tetap default
  await expect(page.getByRole('button', { name: 'Commercial' })).toHaveClass(/bg-\[#0F5C5F\]/);
  const namaBulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulanIni = namaBulan[sekarang.getMonth()];
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - ${bulanIni} ${tahun}` })).toBeVisible();
});