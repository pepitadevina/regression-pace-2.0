import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';
import { pilihTab } from '../../../../helpers/tab';

// Memilih wilayah yang tidak memiliki data (W01) harus memunculkan pesan kosong.
test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');
  await pilihTab(page, 'SME');

  const widget = page
    .locator('div')
    .filter({ has: page.getByRole('heading', { name: 'Wilayah', exact: true }) })
    .filter({ hasText: 'On Progress' })
    .last();

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  // buka dropdown, pilih W01 (wilayah kosong)
  await widget.getByText(/^W\d{2}$/).first().click();
  await page.getByText('W01', { exact: true }).last().click();
  await page.waitForTimeout(1500);

  // label berubah ke W01
  await expect(widget.getByText('W01', { exact: true }).first()).toBeVisible();

  // area grafik dan tabel menampilkan pesan kosong
  await expect(widget.getByText(/Tidak Ada Data Grafik/i)).toBeVisible();
  await expect(widget.getByText(/Tidak ada data untuk wilayah/i)).toBeVisible();
});