import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');

  // cari kotak widget Jenis Rekening (kotak terkecil yang berisi judul dan legenda)
  const widget = page
    .locator('div')
    .filter({ has: page.getByText('Jenis Rekening', { exact: true }) })
    .filter({ hasText: 'Eksternal' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  // judul widget
  await expect(widget.getByText('Jenis Rekening', { exact: true })).toBeVisible();

  // tiga kategori
  await expect(widget.getByText('Internal', { exact: true })).toBeVisible();
  await expect(widget.getByText('Campuran', { exact: true })).toBeVisible();
  await expect(widget.getByText('Eksternal', { exact: true })).toBeVisible();

  // bagian tengah donut: tulisan "Pengajuan" dan angka totalnya
  await expect(widget.getByText('Pengajuan', { exact: true })).toBeVisible();
  await expect(widget.getByText(/^\d+$/).first()).toBeVisible();
});