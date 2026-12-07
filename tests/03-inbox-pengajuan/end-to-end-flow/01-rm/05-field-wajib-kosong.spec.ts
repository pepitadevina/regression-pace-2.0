import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'rm');

  // buka form Tambah Data
  await page.getByRole('link', { name: 'Inbox Pengajuan Inbox' }).click();
  await page.getByRole('button', { name: 'Tambah Data' }).click();

  // klik "Buat Pengajuan" TANPA mengisi form apa pun
  await page.getByRole('button', { name: 'Buat Pengajuan' }).click();

  // harus muncul pesan "harap diisi" di field yang kosong
  await expect(page.getByText(/harap diisi/i).first()).toBeVisible({ timeout: 10000 });

  const jumlahPesan = await page.getByText(/harap diisi/i).count();
  console.log('JUMLAH PESAN "harap diisi":', jumlahPesan);
  expect(jumlahPesan, 'tidak ada pesan validasi "harap diisi"').toBeGreaterThan(0);
});