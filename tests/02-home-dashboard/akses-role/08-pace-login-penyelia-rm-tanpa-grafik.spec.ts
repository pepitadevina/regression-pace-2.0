import { test, expect } from '@playwright/test';
import { login } from '../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'penyelia-rm');
  await expect(page.getByText('Tren Pengajuan')).not.toBeVisible();
  await expect(page.getByText('Jenis Rekening')).not.toBeVisible();
  await expect(page.getByText('Periode Pengajuan per Tahun')).not.toBeVisible();
  await expect(page.getByText('Status Pengajuan', { exact: true })).not.toBeVisible();
  await expect(page.getByText('Detail Unit CMB')).not.toBeVisible();
});