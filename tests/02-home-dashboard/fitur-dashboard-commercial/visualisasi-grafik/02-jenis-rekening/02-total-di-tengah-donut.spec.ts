import { test, expect } from '@playwright/test';
import { login } from '../../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(90000);
  await login(page, 'spv');

  const widgetJenis = page
    .locator('div')
    .filter({ has: page.getByText('Jenis Rekening', { exact: true }) })
    .filter({ hasText: 'Eksternal' })
    .last();

  const widgetStatus = page
    .locator('div')
    .filter({ has: page.getByText('Status Pengajuan', { exact: true }) })
    .filter({ hasText: 'Total' })
    .last();

  await widgetJenis.scrollIntoViewIfNeeded();
  await expect(widgetJenis).toBeVisible();
  await expect(widgetStatus).toBeVisible();

  // baca seluruh tulisan di tiap widget
  const bacaTeks = async (w: typeof widgetJenis) =>
    ((await w.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  const teksJenis = await bacaTeks(widgetJenis);
  const teksStatus = await bacaTeks(widgetStatus);

  // ambil angka yang menempel pada sebuah kata (angka bisa di depan atau di belakang kata)
  const ambilAngka = (teks: string, kata: string) => {
    const cocok = teks.match(new RegExp(`${kata}\\s*(\\d+)|(\\d+)\\s*${kata}`));
    return cocok ? Number(cocok[1] ?? cocok[2]) : NaN;
  };

  const totalJenis = ambilAngka(teksJenis, 'Pengajuan');
  const totalStatus = ambilAngka(teksStatus, 'Total');
  console.log('TOTAL JENIS REKENING:', totalJenis, '| TOTAL STATUS PENGAJUAN:', totalStatus);

  // angka tengah donut Jenis Rekening muncul dan berupa angka bulat
  expect(Number.isNaN(totalJenis), `angka tengah Jenis Rekening tidak ditemukan di teks: "${teksJenis}"`).toBe(false);

  // angka tengah sama dengan total di widget Status Pengajuan
  expect(Number.isNaN(totalStatus), `angka total Status Pengajuan tidak ditemukan di teks: "${teksStatus}"`).toBe(false);
  expect(totalJenis, `angka tengah Jenis Rekening (${totalJenis}) tidak sama dengan total Status Pengajuan (${totalStatus})`).toBe(totalStatus);
});