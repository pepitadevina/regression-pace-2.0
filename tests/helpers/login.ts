import { Page, expect } from '@playwright/test';
import { akun } from './akun';

export async function login(page: Page, role: keyof typeof akun, opts: { tungguDashboard?: boolean } = {}) {
  const { tungguDashboard = true } = opts;
  const { username, password, provider } = akun[role];

  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Masukkan username anda' }).fill(username);
  await page.getByRole('textbox', { name: 'Masukkan password anda' }).fill(password);
  await page.getByRole('combobox').click();
  await page.getByRole('option', { name: provider, exact: true }).click();
  await page.getByRole('button', { name: 'Login' }).click();

  if (tungguDashboard) {
    await page.waitForURL(/dashboard/, { timeout: 60000 });
    await expect(page.getByText('Selamat datang di Portal PACE 2.0')).toBeVisible({ timeout: 30000 });
  } else {
    // cukup tunggu keluar dari halaman login
    await page.waitForURL((u) => !u.toString().includes('/login'), { timeout: 60000 });
  }
}