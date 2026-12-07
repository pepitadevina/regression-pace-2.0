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

  const widgetJenis = page
    .locator('div')
    .filter({ has: page.getByText('Jenis Rekening', { exact: true }) })
    .filter({ hasText: 'Eksternal' })
    .last();

  const widgetStatus = page
    .locator('div')
    .filter({ has: page.getByText('Status Pengajuan', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .filter({ hasText: 'Total' })
    .last();

  await widgetJenis.scrollIntoViewIfNeeded();
  await expect(widgetJenis).toBeVisible();
  await expect(widgetStatus).toBeVisible();

  const bacaTeks = async (w: typeof widgetJenis) => ((await w.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  const ambilAngka = (teks: string, kata: string) => {
    const cocok = teks.match(new RegExp(`${kata}\\s*(\\d+)|(\\d+)\\s*${kata}`));
    return cocok ? Number(cocok[1] ?? cocok[2]) : NaN;
  };

  const totalJenis = ambilAngka(await bacaTeks(widgetJenis), 'Pengajuan');
  const totalStatus = ambilAngka(await bacaTeks(widgetStatus), 'Total');
  console.log('TOTAL JENIS:', totalJenis, '| TOTAL STATUS:', totalStatus);

  expect(Number.isNaN(totalJenis), 'angka tengah Jenis Rekening tidak ditemukan').toBe(false);
  expect(Number.isNaN(totalStatus), 'angka total Status Pengajuan tidak ditemukan').toBe(false);
  expect(totalJenis, `angka tengah Jenis (${totalJenis}) tidak sama dengan total Status (${totalStatus})`).toBe(totalStatus);
});