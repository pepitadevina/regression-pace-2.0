import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(180000);
  await login(page, 'spv');

  // buka Inbox Pengajuan, tab Inbox
  await page.goto('/inbox-pengajuan');
  await expect(page).toHaveURL(/inbox-pengajuan/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  await page.waitForLoadState('networkidle').catch(() => {});

  // target: pengajuan reject-analyst
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Reject Analyst PACE' });
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Reject Analyst PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan Reject Analyst PACE untuk resubmit + send result');

  // buka detail, tangkap id
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });
  const id = page.url().match(/view-inbox\/(\d+)/)?.[1];
  console.log('ID PENGAJUAN:', id);
  expect(id, 'id pengajuan tidak terbaca dari URL').toBeTruthy();

  // ---------- LANGKAH 1: RESUBMIT RULES ----------
  await page.getByRole('button', { name: /REKENING (INTERNAL|EKSTERNAL)/i }).first().click();
  await page.getByRole('button', { name: 'Preview' }).click();
  await page.getByRole('button', { name: 'Re Submit Rules' }).click();
  await page.getByRole('button', { name: 'Ya' }).click();
  await expect(page.getByText('Data loaded successfully').first()).toBeVisible({ timeout: 15000 });

  // ---------- LANGKAH 2: SEND RESULT (sekarang harus bisa) ----------
  const statusCombo = page.locator('app-select-text').filter({ hasText: 'Masukkan status' }).getByRole('combobox');
  const opsiSendResult = page.getByRole('option', { name: 'Send Result' });

  let terpilih = false;
  for (let percobaan = 1; percobaan <= 8 && !terpilih; percobaan++) {
    console.log(`Percobaan ${percobaan}: buka halaman detail fresh...`);
    await page.goto(`/inbox-pengajuan/view-inbox/${id}`);
    await expect(page.getByRole('button', { name: 'Approval' })).toBeEnabled({ timeout: 30000 });
    await page.getByRole('button', { name: 'Approval' }).click();
    await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).waitFor({ state: 'visible', timeout: 30000 });

    await statusCombo.click();
    await page.waitForTimeout(800);
    if (await opsiSendResult.count() > 0) {
      await opsiSendResult.click();
      terpilih = true;
      break;
    }
    console.log(`Percobaan ${percobaan}: "Send Result" belum muncul, ulang dari halaman fresh...`);
  }
  expect(terpilih, 'Opsi "Send Result" tidak muncul setelah beberapa kali buka halaman').toBe(true);

  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('spv send result setelah resubmit');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI =================
  await expect(page.getByText(/berhasil dikirim/i).first()).toBeVisible({ timeout: 10000 });
  await page.goto(`/monitoring/detail/${id}`);
  await page.getByRole('button', { name: 'History Pengajuan' }).click();
  await expect(page.getByText('RM Verification').first()).toBeVisible({ timeout: 15000 });
});