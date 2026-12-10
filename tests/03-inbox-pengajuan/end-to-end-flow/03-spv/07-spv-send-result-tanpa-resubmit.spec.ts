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

  // target: pengajuan reject-analyst (yang WAJIB resubmit sebelum send result)
  const antrian = () => page.locator('tbody tr').filter({ hasText: 'Reject Analyst PACE' });
  await antrian().first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  const jumlah = await antrian().count();
  console.log('ANTRIAN "Reject Analyst PACE":', jumlah);
  test.skip(jumlah === 0, 'Tidak ada pengajuan Reject Analyst PACE untuk diuji paksa send result');

  // buka detail, tangkap id
  await antrian().first().getByRole('button', { name: 'Detail' }).scrollIntoViewIfNeeded();
  await antrian().first().getByRole('button', { name: 'Detail' }).click();
  await page.waitForURL(/view-inbox\/\d+/, { timeout: 30000 });
  const id = page.url().match(/view-inbox\/(\d+)/)?.[1];
  console.log('ID PENGAJUAN:', id);
  expect(id, 'id pengajuan tidak terbaca dari URL').toBeTruthy();

  // pilih Send Result (ulang buka halaman fresh sampai opsinya muncul)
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

  // isi komentar lalu paksa submit
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('paksa send tanpa resubmit');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();

  // ================= VERIFIKASI (harus DITOLAK) =================
  await expect(page.getByText(/resubmit first/i).first()).toBeVisible({ timeout: 10000 });
});