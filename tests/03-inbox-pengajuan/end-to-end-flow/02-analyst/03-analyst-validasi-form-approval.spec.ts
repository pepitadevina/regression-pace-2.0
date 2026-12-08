import { test, expect } from '@playwright/test';
import { login } from '../../../helpers/login';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  test.setTimeout(120000);
  await login(page, 'analyst');

  // buka Inbox
  await page.goto('/inbox');
  await expect(page).toHaveURL(/\/inbox(?!-)/, { timeout: 30000 });
  await page.waitForTimeout(1500);

  // skip kalau inbox kosong
  const inbox = () => page.locator('tbody tr');
  const jumlah = await inbox().count();
  test.skip(jumlah === 0, 'Inbox analyst kosong, tidak ada pengajuan untuk diproses');

  // buka detail pengajuan pertama
  const tombolDetail = inbox().first().getByRole('button').first();
  await tombolDetail.scrollIntoViewIfNeeded();
  await tombolDetail.click();

  // buka tab Approval
  await page.getByRole('button', { name: 'REKENING INTERNAL' }).click();
  await page.getByRole('button', { name: 'Approval' }).click();

  // klik Submit tanpa mengisi apa pun
  await page.getByRole('button', { name: 'Submit' }).click();

  // harus muncul toast + pesan validasi di 3 field wajib
  await expect(page.getByText(/Periksa kembali form/i).first()).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('Status harap di isi')).toBeVisible();
  await expect(page.getByText('Assign to harap di isi')).toBeVisible();
  await expect(page.getByText('Komentar harap di isi')).toBeVisible();
});