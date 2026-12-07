import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';
import { pilihTab } from '../../../../helpers/tab';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');
  await pilihTab(page, 'SME');

  const tahunIni = new Date().getFullYear();

  const widget = page
    .locator('div')
    .filter({ has: page.getByText('Periode Pengajuan per Tahun', { exact: true }) })
    .last();

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  // judul widget
  await expect(widget.getByText('Periode Pengajuan per Tahun', { exact: true })).toBeVisible();

  // ada label tahun berjalan di sumbu bawah
  await expect(widget.getByText(String(tahunIni), { exact: true }).first()).toBeVisible();

  // ada minimal satu angka (jumlah pengajuan di atas batang)
  await expect(widget.getByText(/^\d+$/).first()).toBeVisible();
});