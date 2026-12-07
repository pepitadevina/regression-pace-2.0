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
    .filter({ has: page.getByText('Jenis Rekening', { exact: true }) })
    .filter({ hasText: 'Eksternal' })
    .last();

  await widget.scrollIntoViewIfNeeded();

  // pengintai: catat tulisan tooltip setiap kali tooltip muncul
  await widget.evaluate((el) => {
    const catatan: string[] = [];
    (window as any).__catatanDonut = catatan;
    new MutationObserver(() => {
      el.querySelectorAll('.apexcharts-tooltip.apexcharts-active').forEach((tip) => {
        catatan.push((tip.textContent ?? '').replace(/\s+/g, ' ').trim());
      });
    }).observe(el, { attributes: true, childList: true, subtree: true, characterData: true });
  });

  // cari pusat dan jari-jari donut dari bagian-bagiannya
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

  // sapukan mouse mengelilingi cincin donut
  for (let derajat = 0; derajat < 360; derajat += 5) {
    const sudut = (derajat * Math.PI) / 180;
    const x = donut.cx + donut.r * 0.85 * Math.sin(sudut);
    const y = donut.cy - donut.r * 0.85 * Math.cos(sudut);
    await page.mouse.move(x, y);
    await page.waitForTimeout(120);
  }

  // baca catatan pengintai
  const catatan: string[] = await page.evaluate(() => (window as any).__catatanDonut);
  const unik = [...new Set(catatan)];
  console.log('TOOLTIP DONUT YANG TERCATAT:', unik);

  const namaDiharapkan = ['Internal', 'Campuran', 'Eksternal'];
  const tooltipDonut = unik.filter((t) => namaDiharapkan.some((n) => t.startsWith(n)));
  expect(tooltipDonut.length, 'tidak ada tooltip donut yang muncul').toBeGreaterThan(0);

  // pecah tulisan yang berulang menjadi potongan per kategori
  const bagian = tooltipDonut.flatMap((t) =>
    t.split(/(?=Internal:|Campuran:|Eksternal:)/).map((b) => b.trim()).filter(Boolean)
  );
  console.log('POTONGAN TOOLTIP:', [...new Set(bagian)]);
  expect(bagian.length).toBeGreaterThan(0);

  // format nilai: angka bulat, tanpa koma, titik, atau tanda %
  for (const b of bagian) {
    expect(b, `format nilai tidak sesuai (harus angka bulat, contoh: 8): "${b}"`)
      .toMatch(/^(Internal|Campuran|Eksternal):\s*\d+$/);
  }
});