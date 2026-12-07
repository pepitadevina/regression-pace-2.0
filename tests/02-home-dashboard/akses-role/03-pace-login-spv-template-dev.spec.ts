import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv-template-dev');
  await expect(page.getByText('Tren Pengajuan')).toBeVisible();
  await expect(page.getByText('Jenis Rekening')).toBeVisible();
  await expect(page.getByText('Periode Pengajuan per Tahun')).toBeVisible();
  await expect(page.getByText('Status Pengajuan', { exact: true })).toBeVisible();
  await expect(page.getByText('Detail Unit CMB')).toBeVisible();
});