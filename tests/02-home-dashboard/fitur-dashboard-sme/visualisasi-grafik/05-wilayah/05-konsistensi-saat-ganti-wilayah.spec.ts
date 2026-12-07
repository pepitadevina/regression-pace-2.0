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

  const dropdown = widget.getByText(/^W\d{2}$/).first();
  const wilayahAwal = (await dropdown.textContent())?.trim() ?? '';
  const potret = async () => ((await widget.innerText()).match(/\d+%?/g) ?? []).join(',');
  const potretAwal = await potret();
  console.log('WILAYAH AWAL:', wilayahAwal, '| POTRET AWAL:', potretAwal);

  // buka dropdown, pilih wilayah lain
  const tujuan = wilayahAwal === 'W01' ? 'W02' : 'W01';
  await dropdown.click();
  await page.getByText(tujuan, { exact: true }).last().click();
  await page.waitForTimeout(1500);

  // label wilayah harus berubah
  const wilayahBaru = (await widget.getByText(/^W\d{2}$/).first().textContent())?.trim() ?? '';
  const potretBaru = await potret();
  console.log('WILAYAH BARU:', wilayahBaru, '| POTRET BARU:', potretBaru);

  expect(wilayahBaru, 'label wilayah tidak berubah setelah ganti').toBe(tujuan);
  expect(wilayahBaru).not.toBe(wilayahAwal);
});