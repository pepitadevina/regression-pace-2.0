import { test, expect } from '@playwright/test';

test.use({
  ignoreHTTPSErrors: true
});

test('test', async ({ page }) => {
  await page.goto('https://192.168.139.203/');
  await page.goto('https://192.168.139.203/login');
  await page.getByRole('textbox', { name: 'Masukkan username anda' }).click();
  await page.getByRole('textbox', { name: 'Masukkan username anda' }).fill('110962');
  await page.getByRole('textbox', { name: 'Masukkan username anda' }).press('Tab');
  await page.getByRole('textbox', { name: 'Masukkan password anda' }).fill('110962');
  await page.getByRole('textbox', { name: 'Masukkan password anda' }).press('Tab');
  await page.getByRole('combobox').press('Enter');
  await page.getByRole('combobox').press('ArrowDown');
  await page.getByRole('combobox').press('Enter');
  await page.getByRole('combobox').press('Tab');
  await page.getByRole('button', { name: 'Clear all' }).press('Tab');
  await page.getByRole('button', { name: 'Login' }).press('Enter');
  await page.waitForTimeout(3000);
  await expect(page.getByText('Selamat datang di Portal PACE 2.0')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});