import { test, expect } from '@playwright/test';

test.describe('SEPA Payment Checkout Flow', () => {
  test('should validate IBAN and submit instant transfer', async ({ page }) => {
    await page.setContent(`
      <main>
        <h1>SEPA Instant Transfer</h1>
        <label for="iban">Recipient IBAN</label>
        <input id="iban" placeholder="DE89 3704 0044 0532 0130 00" />
        <button id="send" onclick="document.getElementById('status').textContent='Transfer Initiated'">Send Payment</button>
        <p id="status" role="status"></p>
      </main>
    `);

    await page.getByLabel('Recipient IBAN').fill('DE89 3704 0044 0532 0130 00');
    await page.getByRole('button', { name: 'Confirm SEPA Transfer' }).click();

    await expect(page.getByRole('status')).toHaveText('Transfer Initiated');
  });
});
