import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(120000);
  await login(page, 'spv');

  // buka Inbox Pengajuan, tab Inbox
  await page.goto('/inbox-pengajuan');
  await expect(page).toHaveURL(/inbox-pengajuan/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  await page.waitForLoadState('networkidle').catch(() => {});

  // hanya proses pengajuan yang direject analyst
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Reject Analyst PACE' });
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Reject Analyst PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan berstatus Reject Analyst PACE di inbox SPV');

  // buka detail
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });

  // buka tab rekening (internal ATAU eksternal), lalu preview
  await page.getByRole('button', { name: /REKENING (INTERNAL|EKSTERNAL)/i }).first().click();
  await page.getByRole('button', { name: 'Preview' }).click();

  // aksi Re Submit Rules
  await page.getByRole('button', { name: 'Re Submit Rules' }).click();
  await page.getByRole('button', { name: 'Ya' }).click();

  // ================= VERIFIKASI =================
  await expect(page.getByText('Data loaded successfully').first()).toBeVisible({ timeout: 15000 });
});