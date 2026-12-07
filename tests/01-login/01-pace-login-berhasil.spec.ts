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
  await page.getByRole('textbox', { name: 'Masukkan password anda' }).fill('Ci12so34!');
  await page.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Branch Domain' }).click();
  await page.getByRole('button', { name: 'Login' }).click();
});