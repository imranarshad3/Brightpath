const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, clickTab, expectToast, apiAs } = require('./helpers');

test.describe('fees and results', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetDb(request);
  });

  test('finance records a desk payment and downloads a branded receipt', async ({ context, page }) => {
    await loginAs(context, 'accountant');
    await page.goto('/fees');
    await expect(page.getByRole('heading', { name: 'Fees & Challan Status' })).toBeVisible();

    const row = page.locator('tr', { hasText: 'INV-2027-002' });
    await expect(row).toBeVisible();
    await expect(row).toContainText('Pending');
    await row.getByRole('button', { name: 'Record Payment', exact: true }).click();

    const payDialog = page.getByRole('dialog');
    await expect(payDialog.getByRole('heading', { name: 'Record Fee Payment' })).toBeVisible();
    await payDialog.locator('#pay-method').selectOption('Bank Transfer');
    const paymentResponse = page.waitForResponse(
      (r) => r.url().includes('/api/fees/pay') && r.request().method() === 'POST'
    );
    await payDialog.getByRole('button', { name: 'Record Payment', exact: true }).click();
    expect((await paymentResponse).ok()).toBeTruthy();
    await expectToast(page, 'Payment recorded in the ledger for Ali Raza via Bank Transfer');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(row.getByText('Paid', { exact: true })).toBeVisible();

    const receiptButton = row.getByRole('button', { name: 'Receipt', exact: true });
    await expect(receiptButton).toBeVisible();
    await receiptButton.click();

    const receiptDialog = page.getByRole('dialog');
    await expect(receiptDialog.getByRole('heading', { name: 'Fee Payment Receipt' })).toBeVisible();
    await expect(receiptDialog.getByText('INV-2027-002')).toBeVisible();
    await expect(receiptDialog.getByText('Ali Raza')).toBeVisible();

    const receiptApi = await page.request.get('/api/fees/receipt/e2e-fee-pending-1', apiAs('accountant'));
    expect(receiptApi.status()).toBe(200);
    const receiptBody = await receiptApi.json();
    expect(receiptBody.receipt.invoiceNo).toBe('INV-2027-002');
    expect(receiptBody.receipt.status).toBe('Paid');

    const downloadPromise = page.waitForEvent('download');
    await receiptDialog.getByRole('button', { name: 'Download Receipt PDF', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('INV-2027-002-receipt.pdf');
    await expectToast(page, 'Branded receipt downloaded for INV-2027-002');
  });

  test('parent online payment shows an honest unconfigured gateway state', async ({ context, page }) => {
    await loginAs(context, 'parent1');
    await page.goto('/fees');
    await expect(page.getByRole('heading', { name: 'Fees & Challan Status' })).toBeVisible();

    const row = page.locator('tr', { hasText: 'INV-2027-002' });
    await expect(row).toBeVisible();
    await expect(row.getByRole('button', { name: 'Record Payment' })).toHaveCount(0);
    const onlineButton = row.getByRole('button', { name: 'Online Payment', exact: true });
    await expect(onlineButton).toBeVisible();

    const checkoutResponse = page.waitForResponse(
      (r) => r.url().includes('/api/fees/checkout') && r.request().method() === 'POST'
    );
    await onlineButton.click();
    const checkout = await checkoutResponse;
    expect(checkout.status()).toBe(503);
    expect((await checkout.json()).error).toBe('gateway_not_configured');
    await expect(page.getByRole('status')).toContainText(
      'Online card payments are not enabled on this deployment.'
    );
    await expect(row).toContainText('Pending');
  });

  test('parent portal challan payment reports the gateway is not enabled', async ({ context, page }) => {
    await loginAs(context, 'parent1');
    await page.goto('/parent');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Assalam o Alaikum, Rashid');
    await clickTab(page, 'Fees & Challans');

    const payButton = page.getByRole('button', { name: /Pay .* challan/ });
    await expect(payButton).toBeVisible();
    const checkoutResponse = page.waitForResponse(
      (r) => r.url().includes('/api/fees/checkout') && r.request().method() === 'POST'
    );
    await payButton.click();
    expect((await checkoutResponse).status()).toBe(503);
    await expectToast(
      page,
      'Online card payments are not enabled on this deployment. Please contact the school office.'
    );
  });

  test('checkout API refuses unpaid gateway sessions for desk roles and parents alike', async ({ request }) => {
    const parentCheckout = await request.post(
      '/api/fees/checkout',
      apiAs('parent1', { data: { invoiceId: 'e2e-fee-pending-1' } })
    );
    expect(parentCheckout.status()).toBe(503);
    expect((await parentCheckout.json()).error).toBe('gateway_not_configured');

    expect(
      (
        await request.post(
          '/api/fees/pay',
          apiAs('parent1', { data: { invoiceId: 'e2e-fee-pending-1', paymentMethod: 'JazzCash' } })
        )
      ).status()
    ).toBe(403);
    expect(
      (
        await request.post(
          '/api/fees/pay',
          apiAs('accountant', { data: { invoiceId: 'e2e-fee-pending-1', paymentMethod: 'Cash Desk' } })
        )
      ).status()
    ).toBe(200);
  });

  test('results render gradebook rows and downloadable report cards', async ({ context, page }) => {
    await loginAs(context, 'admin');
    await page.goto('/results');
    await expect(page.getByRole('heading', { name: 'Exam Results' })).toBeVisible();
    await expect(page.getByText('All Term Results')).toBeVisible();

    const aliRow = page.locator('tr', { hasText: 'Ali Raza' }).filter({ hasText: 'Mathematics' });
    await expect(aliRow).toBeVisible();
    await expect(aliRow).toContainText('94 / 100');

    const downloadPromise = page.waitForEvent('download');
    await aliRow.getByRole('button', { name: 'PDF', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('ali-raza-report-card.pdf');
    await expectToast(page, 'Report card downloaded for Ali Raza');

    await page.getByRole('button', { name: 'Preview & Print', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Progress Report' })).toBeVisible();
    await expect(dialog.getByText('BrightPath School & LMS')).toBeVisible();
    await expect(dialog.getByText('Ali Raza — Class 4-A')).toBeVisible();
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    const filterGroup = page.getByRole('group', { name: 'Filter by student' });
    await filterGroup.getByRole('button', { name: 'Sara Khan', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Sara Khan — Class 7-A' })).toBeVisible();
    await expect(page.getByText('Mathematics').first()).toBeVisible();
    await expect(page.locator('tr', { hasText: 'Ali Raza' })).toHaveCount(0);
  });

  test('student results are scoped to their own records', async ({ context, page }) => {
    await loginAs(context, 'student1');
    await page.goto('/results');
    await expect(page.getByRole('heading', { name: 'Exam Results' })).toBeVisible();
    await expect(page.locator('tr', { hasText: 'Ali Raza' }).first()).toBeVisible();
    await expect(page.locator('tr', { hasText: 'Sara Khan' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Filter by student' })).toHaveCount(0);
  });
});
