import { test, expect } from '@playwright/test';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  await page.goto('https://192.168.139.203/');
  await page.goto('https://192.168.139.203/login');
  await page.getByRole('textbox', { name: 'Masukkan username anda' }).click();
  await page.getByRole('textbox', { name: 'Masukkan username anda' }).fill('94683');
  await page.getByRole('textbox', { name: 'Masukkan password anda' }).click();
  await page.getByRole('textbox', { name: 'Masukkan password anda' }).fill('Ciso94683!');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.goto('https://192.168.139.203/dashboard');
  await page.getByRole('link', { name: 'Inbox Inbox' }).click();
  await page.getByRole('row', { name: '2 2026-12-04 16:58' }).getByRole('button').click();
  await page.getByText('DATA KEY PERSON,PENGURUS, DAN PEMEGANG SAHAM GROUP USAHA REKENING INTERNAL').click();
  await page.getByRole('button', { name: 'REKENING INTERNAL' }).click();
  await page.getByRole('button', { name: 'Approval' }).click();
  await page.locator('ng-select').filter({ hasText: 'Masukkan status' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Submit Result' }).click();
  await page.locator('ng-select').filter({ hasText: 'Pilih assign' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Alex Ferdinand Gunawan' }).click();
  await page.locator('ng-select').filter({ hasText: 'Pilih Keterangan' }).getByRole('combobox').click();
  await page.getByRole('option', { name: 'Cukup' }).click();
  await page.getByRole('option', { name: 'Data Tersedia' }).click();
  await page.getByRole('option', { name: 'Sudah Sesuai' }).click();
  await page.getByText('Kembali Detail Pengajuan').click();
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).click();
  await page.getByRole('textbox', { name: 'Silahkan masukkan komentar' }).fill('analyst ok');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.locator('app-modal').getByRole('button', { name: 'Submit' }).click();
});