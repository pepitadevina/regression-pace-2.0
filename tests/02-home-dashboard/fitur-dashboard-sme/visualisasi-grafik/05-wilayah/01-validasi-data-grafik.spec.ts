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

  const widget = page
    .locator('div')
    .filter({ has: page.getByRole('heading', { name: 'Wilayah', exact: true }) })
    .filter({ hasText: 'On Progress' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  // judul widget
  await expect(widget.getByRole('heading', { name: 'Wilayah', exact: true })).toBeVisible();

  // tiga kategori (muncul di legenda dan header tabel, pakai .first())
  await expect(widget.getByText('Done Kantor Pusat', { exact: true }).first()).toBeVisible();
  await expect(widget.getByText('Ditolak Kantor Pusat', { exact: true }).first()).toBeVisible();
  await expect(widget.getByText('On Progress', { exact: true }).first()).toBeVisible();

  // ada pilihan wilayah (W + angka), apa pun defaultnya
  await expect(widget.getByText(/^W\d{2}$/).first()).toBeVisible();
});