import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';
import { pilihTab } from '../../../../helpers/tab';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  const namaBulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const tahun = new Date().getFullYear();
  const bulanIni = new Date().getMonth();

  test.skip(bulanIni < 1, 'Januari: belum ada dua periode berbeda untuk dibandingkan');

  const awal2 = namaBulan[bulanIni - 1];
  const akhir2 = namaBulan[bulanIni];

  await login(page, 'spv');
  await pilihTab(page, 'SME');

  const widget = page
    .locator('div')
    .filter({ has: page.getByRole('heading', { name: 'Wilayah', exact: true }) })
    .filter({ hasText: 'On Progress' })
    .last();

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  const potret = async () => ((await widget.innerText()).match(/\d+%?/g) ?? []).join(',');

  // ---------- Periode 1: Jan - Feb ----------
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: 'Jan', exact: true }).click();
  await page.getByRole('button', { name: 'Feb', exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode Jan ${tahun} - Feb ${tahun}` })).toBeVisible();
  await page.waitForTimeout(1500);
  const potret1 = await potret();
  console.log('POTRET PERIODE 1 (Jan-Feb):', potret1);

  // ---------- Periode 2: bulan lalu - bulan ini ----------
  await page.getByRole('button', { name: /^Periode/ }).click();
  await page.getByRole('button', { name: awal2, exact: true }).click();
  await page.getByRole('button', { name: akhir2, exact: true }).click();
  await page.getByRole('button', { name: 'Terapkan' }).click();
  await expect(page.getByRole('button', { name: `Periode ${awal2} ${tahun} - ${akhir2} ${tahun}` })).toBeVisible();
  await page.waitForTimeout(1500);
  const potret2 = await potret();
  console.log('POTRET PERIODE 2:', potret2);

  expect(potret1.length, 'widget kosong di periode 1').toBeGreaterThan(0);
  expect(potret2, 'chart tidak berubah saat periode diganti').not.toBe(potret1);
});