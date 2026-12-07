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

  const grafik = page.locator('#apexchartsmain-combo-chart');
  const titik = grafik.locator('.apexcharts-marker');
  await grafik.scrollIntoViewIfNeeded();

  await grafik.evaluate((el) => {
    const tip = el.querySelector('.apexcharts-tooltip') as HTMLElement;
    const catatan: string[] = [];
    (window as any).__catatanTooltip = catatan;
    new MutationObserver(() => {
      if (tip.classList.contains('apexcharts-active')) {
        catatan.push((tip.textContent ?? '').replace(/\s+/g, ' ').trim());
      }
    }).observe(tip, { attributes: true, childList: true, subtree: true, characterData: true });
  });

  const jumlah = await titik.count();
  expect(jumlah).toBeGreaterThan(0);

  for (let i = 0; i < jumlah; i++) {
    const kotak = await titik.nth(i).boundingBox();
    if (!kotak) continue;
    await page.mouse.move(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
    await page.waitForTimeout(300);
  }

  const catatan: string[] = await page.evaluate(() => (window as any).__catatanTooltip);
  console.log('TOOLTIP YANG TERCATAT:', [...new Set(catatan)]);

  const namaDiharapkan = ['Done Kantor Pusat %', 'Ditolak Kantor Pusat %', 'On Progress %'];
  const tooltipPersen = catatan.filter((t) => namaDiharapkan.some((n) => t.startsWith(n)));
  expect(tooltipPersen.length, 'tidak ada tooltip persen yang muncul').toBeGreaterThan(0);

  const namaTerlihat = new Set<string>();
  for (const teks of tooltipPersen) {
    expect(teks, `tooltip tidak ada nilai persen: "${teks}"`).toMatch(/\d+([.,]\d+)?%$/);
    namaTerlihat.add(namaDiharapkan.find((n) => teks.startsWith(n))!);
  }

  expect([...namaTerlihat].sort()).toEqual([...namaDiharapkan].sort());
});