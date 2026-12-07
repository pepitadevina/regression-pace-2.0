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

  const awal = 'Jan';
  const akhir = namaBulan[bulanIni];
  
  const terpilih = /bg-\[#1B4D7E\]/;
  const tombolAwal = page.getByRole('button', { name: awal, exact: true });
  const tombolAkhir = page.getByRole('button', { name: akhir, exact: true });

  await login(page, 'spv');

  // pilih dua bulan, buktikan sempat terpilih
  await page.getByRole('button', { name: /^Periode/ }).click();
  await tombolAwal.click();
  await tombolAkhir.click();
  await expect(tombolAwal).toHaveClass(terpilih);
  await expect(tombolAkhir).toHaveClass(terpilih);

  // klik Reset
  await page.getByRole('button', { name: 'Reset', exact: true }).click();

  // panel masih terbuka, bulan jadi polos
  await expect(page.getByRole('button', { name: 'Terapkan' })).toBeVisible();
  await expect(tombolAwal).not.toHaveClass(terpilih);
  await expect(tombolAkhir).not.toHaveClass(terpilih);

  // tulisan periode tidak berubah
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - ${namaBulan[bulanIni]} ${tahun}`, exact: true })).toBeVisible();
});