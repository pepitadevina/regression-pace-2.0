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

  // angka di tengah donut
  const teksWidget = ((await widget.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  const cocok = teksWidget.match(/Pengajuan\s*(\d+)|(\d+)\s*Pengajuan/);
  const totalTengah = cocok ? Number(cocok[1] ?? cocok[2]) : NaN;
  expect(Number.isNaN(totalTengah), 'angka tengah donut tidak ditemukan').toBe(false);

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

  // baca catatan, pecah tulisan yang berulang, lalu ambil angka tiap kategori
  const catatan: string[] = await page.evaluate(() => (window as any).__catatanDonut);
  const bagian = [...new Set(catatan)].flatMap((t) =>
    t.split(/(?=Internal:|Campuran:|Eksternal:)/).map((b) => b.trim()).filter(Boolean)
  );

  const nilaiPerKategori = new Map<string, Set<number>>();
  for (const b of bagian) {
    const m = b.match(/^(Internal|Campuran|Eksternal):\s*(\d+)$/);
    if (!m) continue;
    if (!nilaiPerKategori.has(m[1])) nilaiPerKategori.set(m[1], new Set());
    nilaiPerKategori.get(m[1])!.add(Number(m[2]));
  }
  console.log('NILAI TIAP KATEGORI:', [...nilaiPerKategori].map(([k, v]) => `${k}=${[...v].join('/')}`), '| ANGKA TENGAH:', totalTengah);

  // ketiga kategori harus terbaca, masing-masing dengan satu nilai yang konsisten
  expect([...nilaiPerKategori.keys()].sort()).toEqual(['Campuran', 'Eksternal', 'Internal']);
  for (const [kategori, nilai] of nilaiPerKategori) {
    expect(nilai.size, `nilai ${kategori} tidak konsisten: ${[...nilai].join(', ')}`).toBe(1);
  }

  // jumlah ketiga angka harus sama dengan angka tengah
  const jumlah = [...nilaiPerKategori.values()].reduce((total, v) => total + [...v][0], 0);
  expect(jumlah, `jumlah tooltip (${jumlah}) tidak sama dengan angka tengah donut (${totalTengah})`).toBe(totalTengah);
});