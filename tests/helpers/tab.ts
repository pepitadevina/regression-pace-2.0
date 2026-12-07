import { Page, expect } from '@playwright/test';

// klik tab (Commercial / SME) dan pastikan jadi aktif (warna hijau tua)
export async function pilihTab(page: Page, nama: 'Commercial' | 'SME') {
  const tombol = page.getByRole('button', { name: nama, exact: true });
  await tombol.click();
  await expect(tombol).toHaveClass(/bg-\[#0F5C5F\]/);
}