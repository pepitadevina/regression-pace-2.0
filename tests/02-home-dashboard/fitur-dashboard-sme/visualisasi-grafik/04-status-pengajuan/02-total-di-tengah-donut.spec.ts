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

  const widgetStatus = page
    .locator('div')
    .filter({ has: page.getByText('Status Pengajuan', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .filter({ hasText: 'Total' })
    .last();

  const widgetJenis = page
    .locator('div')
    .filter({ has: page.getByText('Jenis Rekening', { exact: true }) })
    .filter({ hasText: 'Eksternal' })
    .last();

  await widgetStatus.scrollIntoViewIfNeeded();
  await expect(widgetStatus).toBeVisible();
  await expect(widgetJenis).toBeVisible();

  const bacaTeks = async (w: typeof widgetStatus) => ((await w.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  const ambilAngka = (teks: string, kata: string) => {
    const cocok = teks.match(new RegExp(`${kata}\\s*(\\d+)|(\\d+)\\s*${kata}`));
    return cocok ? Number(cocok[1] ?? cocok[2]) : NaN;
  };

  const totalStatus = ambilAngka(await bacaTeks(widgetStatus), 'Total');
  const totalJenis = ambilAngka(await bacaTeks(widgetJenis), 'Pengajuan');
  console.log('TOTAL STATUS:', totalStatus, '| TOTAL JENIS:', totalJenis);

  expect(Number.isNaN(totalStatus), 'angka tengah Status Pengajuan tidak ditemukan').toBe(false);
  expect(Number.isNaN(totalJenis), 'angka total Jenis Rekening tidak ditemukan').toBe(false);
  expect(totalStatus, `angka tengah Status (${totalStatus}) tidak sama dengan total Jenis Rekening (${totalJenis})`).toBe(totalJenis);
});