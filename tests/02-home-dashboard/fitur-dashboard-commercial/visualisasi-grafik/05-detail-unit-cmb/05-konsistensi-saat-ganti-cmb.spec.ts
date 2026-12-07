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

  const potret = async () => ((await widget.innerText()).match(/\d+%?/g) ?? []).join(',');

  // default CMB 1
  await expect(widget.getByRole('button', { name: 'CMB 1' })).toBeVisible();
  await page.waitForTimeout(1000);
  const potretCMB1 = await potret();
  console.log('POTRET CMB 1:', potretCMB1);

  // ganti ke CMB 2
  await widget.getByRole('button', { name: 'CMB 1' }).click();
  await page.getByText('CMB 2', { exact: true }).click();
  await expect(widget.getByRole('button', { name: 'CMB 2' })).toBeVisible();
  await page.waitForTimeout(1500);
  const potretCMB2 = await potret();
  console.log('POTRET CMB 2:', potretCMB2);

  // chart/tabel harus berubah mengikuti CMB
  expect(potretCMB1.length, 'widget kosong di CMB 1').toBeGreaterThan(0);
  expect(potretCMB2, 'chart tidak berubah saat CMB diganti').not.toBe(potretCMB1);
});