import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(150000);
  await login(page, 'spv');

  // buka Inbox Pengajuan, tab Inbox
  await page.goto('/inbox-pengajuan');
  await expect(page).toHaveURL(/inbox-pengajuan/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  await page.waitForLoadState('networkidle').catch(() => {});

  // hanya proses pengajuan hasil analyst-approve
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Approval Supervisor PACE' });
  
  // tunggu baris antrian benar-benar muncul; kalau memang tidak ada, lanjut dengan 0
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Approval Supervisor PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan berstatus Approval Supervisor PACE di inbox SPV');  
  
  // buka detail, tangkap id
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });
  const id = page.url().match(/view-inbox\/(\d+)/)?.[1];
  console.log('ID PENGAJUAN:', id);
  expect(id, 'id pengajuan tidak terbaca dari URL').toBeTruthy();

    // siapkan locator dropdown status + opsi Send Result
  const statusCombo = page.locator('app-select-text').filter({ hasText: 'Masukkan status' }).getByRole('combobox');
  const opsiSendResult = page.getByRole('option', { name: 'Send Result' });

  let terpilih = false;
  for (let percobaan = 1; percobaan <= 8 && !terpilih; percobaan++) {
    console.log(`Percobaan ${percobaan}: buka halaman detail fresh...`);

    // buka ulang halaman detail dari alamatnya (fresh, bukan reload)
    await page.goto(`/inbox-pengajuan/view-inbox/${id}`);

    // tunggu tombol Approval siap, klik, tunggu form
    await expect(page.getByRole('button', { name: 'Approval' })).toBeEnabled({ timeout: 30000 });
    await page.getByRole('button', { name: 'Approval' }).click();
    await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).waitFor({ state: 'visible', timeout: 30000 });

    // buka dropdown status, cek apakah "Send Result" sudah muncul
    await statusCombo.click();
    await page.waitForTimeout(800);

    if (await opsiSendResult.count() > 0) {
      await opsiSendResult.click();
      terpilih = true;
      break;
    }

    // belum muncul -> ulang dari atas (buka halaman fresh lagi)
    console.log(`Percobaan ${percobaan}: "Send Result" belum muncul, ulang dari halaman fresh...`);
  }
  expect(terpilih, 'Opsi "Send Result" tidak muncul setelah beberapa kali buka halaman').toBe(true);

  // komentar wajib lalu submit
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('spv ok');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  await expect(page.getByText(/Data berhasil dikirim/i).first()).toBeVisible({ timeout: 10000 });

  // buka halaman monitoring pengajuan lalu klik tab History Pengajuan
  await page.goto(`/monitoring/detail/${id}`);
  await page.getByRole('button', { name: 'History Pengajuan' }).click();

  // pastikan status terakhir = RM Verification
  await expect(page.getByText('RM Verification').first()).toBeVisible({ timeout: 15000 });
});