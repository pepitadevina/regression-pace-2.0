import { test } from '@playwright/test';

// Di tab SME tidak ada periode yang benar-benar kosong (0-0-0) pada data saat ini,
// jadi skenario "periode tanpa pengajuan" tidak bisa diuji otomatis. Diuji manual.
test.use({
  ignoreHTTPSErrors: true
});

test('test', async () => {
  test.skip(true, 'Tidak ada periode kosong (0-0-0) di tab SME; skenario ini diuji manual');
});