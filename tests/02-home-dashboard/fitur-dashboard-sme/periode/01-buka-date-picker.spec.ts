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

  // buka date picker (nama tombol dibuat umum, supaya tidak merah saat bulan berganti)
  await page.getByRole('button', { name: /^Periode/ }).click();

  // isi panel: tombol dan quick select
  await expect(page.getByRole('button', { name: 'Terapkan' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reset' })).toBeVisible();
  await expect(page.getByText('1 bulan terakhir')).toBeVisible();
  await expect(page.getByText('3 bulan terakhir')).toBeVisible();
  await expect(page.getByText('6 bulan terakhir')).toBeVisible();
  await expect(page.getByText('Tahun ini', { exact: true })).toBeVisible();

  // kondisi default: Jan dan bulan ini terpilih, bulan setelahnya disabled
  const namaBulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const bulanIni = new Date().getMonth();
  const terpilih = /bg-\[#1B4D7E\]/;

  for (let i = 0; i < 12; i++) {
    const tombol = page.getByRole('button', { name: namaBulan[i], exact: true });

    if (i > bulanIni) {
      await expect(tombol).toBeDisabled();
    } else {
      await expect(tombol).toBeEnabled();
    }

    if (i === 0 || i === bulanIni) {
      await expect(tombol).toHaveClass(terpilih);
    } else {
      await expect(tombol).not.toHaveClass(terpilih);
    }
  }
});