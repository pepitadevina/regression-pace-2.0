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

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  // wilayah default (yang ada datanya)
  const wilayah = (await widget.getByText(/^W\d{2}$/).first().textContent())?.trim() ?? '';
  console.log('WILAYAH DEFAULT:', wilayah);
  expect(wilayah, 'label wilayah tidak terbaca').toMatch(/^W\d{2}$/);

  // tabel terisi: minimal satu baris data
  const baris = widget.locator('table tbody tr');
  const jumlahBaris = await baris.count();
  console.log('JUMLAH BARIS:', jumlahBaris);
  expect(jumlahBaris, 'tabel wilayah kosong').toBeGreaterThan(0);

  // tabel memuat angka (kolom total)
  const teksTabel = ((await widget.locator('table').innerText()) ?? '').replace(/\s+/g, ' ').trim();
  console.log('ISI TABEL:', teksTabel);
  expect(teksTabel, 'tabel tidak memuat angka').toMatch(/\d+/);
});