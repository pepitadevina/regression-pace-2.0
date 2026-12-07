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
    .filter({ has: page.getByText('Status Pengajuan', { exact: true }) })
    .filter({ hasText: 'On Progress' })
    .filter({ hasText: 'Total' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  await widget.evaluate((el) => {
    const catatan: string[] = [];
    (window as any).__catatanDonut = catatan;
    new MutationObserver(() => {
      el.querySelectorAll('.apexcharts-tooltip.apexcharts-active').forEach((tip) => {
        catatan.push((tip.textContent ?? '').replace(/\s+/g, ' ').trim());
      });
    }).observe(el, { attributes: true, childList: true, subtree: true, characterData: true });
  });

  const irisan = widget.locator('.apexcharts-pie-area');
  expect(await irisan.count(), 'bagian donut tidak ditemukan').toBeGreaterThan(0);

  const donut = await irisan.evaluateAll((els) => {
    const kotak = els.map((e) => e.getBoundingClientRect());
    const kiri = Math.min(...kotak.map((k) => k.left));
    const kanan = Math.max(...kotak.map((k) => k.right));
    const atas = Math.min(...kotak.map((k) => k.top));
    const bawah = Math.max(...kotak.map((k) => k.bottom));
    return { cx: (kiri + kanan) / 2, cy: (atas + bawah) / 2, r: Math.min(kanan - kiri, bawah - atas) / 2 };
  });

  for (let derajat = 0; derajat < 360; derajat += 2) {
    const sudut = (derajat * Math.PI) / 180;
    const x = donut.cx + donut.r * 0.85 * Math.sin(sudut);
    const y = donut.cy - donut.r * 0.85 * Math.cos(sudut);
    await page.mouse.move(x, y);
    await page.waitForTimeout(80);
  }

  const catatan: string[] = await page.evaluate(() => (window as any).__catatanDonut);
  const unik = [...new Set(catatan)];
  console.log('TOOLTIP DONUT YANG TERCATAT:', unik);

  const namaDiharapkan = ['Done Kantor Pusat', 'Ditolak Kantor Pusat', 'On Progress'];
  const tooltipDonut = unik.filter((t) => namaDiharapkan.some((n) => t.startsWith(n)));
  expect(tooltipDonut.length, 'tidak ada tooltip donut yang muncul').toBeGreaterThan(0);

  const bagian = tooltipDonut.flatMap((t) =>
    t.split(/(?=Done Kantor Pusat:|Ditolak Kantor Pusat:|On Progress:)/).map((b) => b.trim()).filter(Boolean)
  );
  console.log('POTONGAN TOOLTIP:', [...new Set(bagian)]);
  expect(bagian.length).toBeGreaterThan(0);

  for (const b of bagian) {
    expect(b, `format nilai tidak sesuai (harus angka bulat, contoh: 8): "${b}"`)
      .toMatch(/^(Done Kantor Pusat|Ditolak Kantor Pusat|On Progress):\s*\d+$/);
  }
});