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
    .filter({ has: page.getByText('Status Pengajuan', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .filter({ hasText: 'Total' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  await expect(widget.getByText('Status Pengajuan', { exact: true })).toBeVisible();
  await expect(widget.getByText('Done Kantor Pusat', { exact: true })).toBeVisible();
  await expect(widget.getByText('Ditolak Kantor Pusat', { exact: true })).toBeVisible();
  await expect(widget.getByText('On Progress', { exact: true })).toBeVisible();
  await expect(widget.getByText('Total', { exact: true })).toBeVisible();
  await expect(widget.getByText(/^\d+$/).first()).toBeVisible();
});