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
    .filter({ has: page.getByText('Jenis Rekening', { exact: true }) })
    .filter({ hasText: 'Eksternal' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  await expect(widget.getByText('Jenis Rekening', { exact: true })).toBeVisible();
  await expect(widget.getByText('Internal', { exact: true })).toBeVisible();
  await expect(widget.getByText('Campuran', { exact: true })).toBeVisible();
  await expect(widget.getByText('Eksternal', { exact: true })).toBeVisible();
  await expect(widget.getByText('Pengajuan', { exact: true })).toBeVisible();
  await expect(widget.getByText(/^\d+$/).first()).toBeVisible();
});