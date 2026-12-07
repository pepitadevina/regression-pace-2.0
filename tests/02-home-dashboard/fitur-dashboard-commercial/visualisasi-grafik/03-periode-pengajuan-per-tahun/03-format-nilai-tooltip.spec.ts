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
    .filter({ has: page.getByText('Periode Pengajuan per Tahun', { exact: true }) })
    .last();

  await expect(widget).toBeVisible({ timeout: 30000 });
  await widget.locator('.apexcharts-bar-area').first().waitFor({ timeout: 30000 });
  await widget.scrollIntoViewIfNeeded();

  // pengintai: catat tulisan tooltip setiap kali muncul
  await widget.evaluate((el) => {
    const catatan: string[] = [];
    (window as any).__catatanBar = catatan;
    new MutationObserver(() => {
      el.querySelectorAll('.apexcharts-tooltip.apexcharts-active').forEach((tip) => {
        catatan.push((tip.textContent ?? '').replace(/\s+/g, ' ').trim());
      });
    }).observe(el, { attributes: true, childList: true, subtree: true, characterData: true });
  });

  // sapu mouse melintasi batang-batang
  const bar = widget.locator('.apexcharts-bar-area');
  const jumlah = await bar.count();
  expect(jumlah, 'batang tidak ditemukan').toBeGreaterThan(0);

  for (let i = 0; i < jumlah; i++) {
    const kotak = await bar.nth(i).boundingBox();
    if (!kotak) continue;
    await page.mouse.move(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
    await page.waitForTimeout(300);
  }

  // baca catatan
  const catatan: string[] = await page.evaluate(() => (window as any).__catatanBar);
  const unik = [...new Set(catatan)];
  console.log('TOOLTIP BAR YANG TERCATAT:', unik);
  expect(unik.length, 'tidak ada tooltip yang muncul').toBeGreaterThan(0);

  // format nilai: setiap angka di tooltip harus bulat (tanpa koma/titik)
  for (const teks of unik) {
    const adaAngka = teks.match(/\d[\d.,]*/g) ?? [];
    expect(adaAngka.length, `tooltip tanpa angka: "${teks}"`).toBeGreaterThan(0);
    for (const angka of adaAngka) {
      expect(angka, `angka tidak bulat di tooltip: "${teks}"`).toMatch(/^\d+$/);
    }
  }
});