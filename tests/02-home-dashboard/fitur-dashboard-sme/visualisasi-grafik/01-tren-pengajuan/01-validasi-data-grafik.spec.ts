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

  await expect(page.getByRole('button', { name: 'Done Kantor Pusat', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ditolak Kantor Pusat', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'On Progress', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Done Kantor Pusat %', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ditolak Kantor Pusat %', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'On Progress %', exact: true })).toBeVisible();
  await expect(page.getByText('Jumlah Pengajuan', { exact: true })).toBeVisible();
  await expect(page.getByText('Persentase (%)', { exact: true })).toBeVisible();
});