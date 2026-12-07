import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');

  const widget = page
    .locator('div')
    .filter({ has: page.getByText('Detail Unit CMB', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .last();

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  // ganti ke CMB 2
  await widget.getByRole('button', { name: 'CMB 1' }).click();
  await page.getByText('CMB 2', { exact: true }).click();
  await expect(widget.getByRole('button', { name: 'CMB 2' })).toBeVisible();
  await page.waitForTimeout(1500);

  // tabel unit terisi: minimal satu baris data
  const baris = widget.locator('table tbody tr');
  const jumlahBaris = await baris.count();
  console.log('JUMLAH BARIS UNIT (CMB 2):', jumlahBaris);
  expect(jumlahBaris, 'tabel unit CMB 2 kosong').toBeGreaterThan(0);

  const teksTabel = ((await widget.locator('table').innerText()) ?? '').replace(/\s+/g, ' ').trim();
  console.log('ISI TABEL (CMB 2):', teksTabel);
  expect(teksTabel, 'tabel unit tidak memuat angka').toMatch(/\d+/);
});