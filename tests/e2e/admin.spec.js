const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, clickTab, expectToast, uploadBuffer } = require('./helpers');

const CSV_STUDENTS = [
  'full_name,email,section,class_name',
  'Bulk Kid,bulk.kid@brightpath.test,middle,Class 7-A',
  'Bad Kid,not-an-email,invalid,Class X',
].join('\n');

test.describe('admin portal', () => {
  test.beforeEach(async ({ context, page, request }) => {
    await resetDb(request);
    await loginAs(context, 'admin');
    await page.goto('/admin');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome Back, Admin!');
  });

  test('shows sidebar tabs and external portal links', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Dashboard navigation' });
    for (const label of [
      'Dashboard',
      'Students',
      'Teachers',
      'Parents',
      'Admissions',
      'Exams',
      'Analytics',
      'Bulk CSV',
      'Audit Log',
      'Deliveries',
    ]) {
      await expect(nav.getByRole('button', { name: label, exact: true })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'Fees', exact: true })).toHaveAttribute('href', '/fees');
    await expect(nav.getByRole('link', { name: 'Attendance', exact: true })).toHaveAttribute(
      'href',
      '/teacher/attendance'
    );
    await expect(nav.getByRole('link', { name: 'Reports', exact: true })).toHaveAttribute(
      'href',
      '/results'
    );
    await expect(nav.getByRole('link', { name: 'Timetable', exact: true })).toHaveAttribute(
      'href',
      '/timetable'
    );
    await expect(nav.getByRole('link', { name: 'Settings', exact: true })).toHaveAttribute(
      'href',
      '/profile'
    );
  });

  test('creates, edits, and deletes a student record', async ({ page }) => {
    // The first edit can trigger compilation of the dynamic profile route.
    test.setTimeout(100_000);
    const expectSaveToast = expect.configure({ timeout: 30_000 });
    const toast = page.getByTestId('toast');
    await page.getByRole('button', { name: 'Add Student', exact: true }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Enroll New Student' })).toBeVisible();
    await dialog.locator('#st-name').fill('Test Student');
    await dialog.locator('#st-sec').selectOption('Middle');
    await dialog.locator('#st-cls').fill('Class 8-B');
    await dialog.locator('#st-par').fill('Test Parent');
    await dialog.locator('#st-ph').fill('03001234567');
    await dialog.getByRole('button', { name: 'Save Student', exact: true }).click();
    await expectSaveToast(toast).toContainText('Enrolled Test Student');

    await clickTab(page, 'Students');
    await page.getByPlaceholder('Search student, ID, parent…').fill('Test Student');
    await expect(page.getByRole('cell', { name: 'Test Student', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Edit Test Student', exact: true }).click();
    const editDialog = page.getByRole('dialog');
    await expect(editDialog.getByRole('heading', { name: 'Edit Student Record' })).toBeVisible();
    await editDialog.locator('#st-name').fill('Test Student Updated');
    await editDialog.getByRole('button', { name: 'Save Student', exact: true }).click();
    await expectSaveToast(toast).toContainText('Updated Test Student Updated');
    await expect(page.getByRole('cell', { name: 'Test Student Updated', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Delete Test Student Updated', exact: true }).click();
    const confirm = page.getByRole('dialog');
    await expect(confirm.getByRole('heading', { name: 'Remove Student Record?' })).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete', exact: true }).click();
    await expectSaveToast(toast).toContainText('Removed Test Student Updated');
    await expect(page.getByRole('cell', { name: 'Test Student Updated', exact: true })).toHaveCount(0);
  });

  test('adds a faculty member', async ({ page }) => {
    await clickTab(page, 'Teachers');
    await page.getByRole('button', { name: 'Add Teacher', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Add Faculty Member' })).toBeVisible();
    await dialog.locator('#tc-name').fill('New Teacher');
    await dialog.locator('#tc-sub').fill('Physics');
    await dialog.locator('#tc-cls').fill('Class 9-A');
    await dialog.locator('#tc-em').fill('new.teacher@brightpath.test');
    await dialog.getByRole('button', { name: 'Add Teacher', exact: true }).click();
    await expectToast(page, 'Added New Teacher to faculty');
    await expect(page.getByRole('cell', { name: 'New Teacher', exact: true })).toBeVisible();
  });

  test('moves an admission application through review', async ({ page }) => {
    await clickTab(page, 'Admissions');
    await expect(page.getByText('Admission Workflow')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Zoya Ahmed', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Details', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Admission Application' })).toBeVisible();
    await dialog.locator('#adm-status').selectOption('Contacted');
    await dialog.locator('#adm-remarks').fill('Called guardian; visit scheduled.');
    await dialog.getByRole('button', { name: 'Save Changes', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.getByRole('button', { name: 'Contacted', exact: true }).click();
    await expect(page.getByRole('cell', { name: 'Zoya Ahmed', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Daniyal Khan', exact: true })).toBeVisible();
  });

  test('marks a pending fee invoice paid from the admin fee view', async ({ page }) => {
    await page.getByRole('button', { name: /View All/ }).click();
    await expect(page.getByRole('heading', { name: 'Fee Collection Quick View' })).toBeVisible();
    const row = page.locator('tr', { hasText: 'INV-2027-002' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Mark Paid', exact: true }).click();
    await expectToast(page, 'Marked INV-2027-002 Paid');
    await expect(row).toContainText('Settled');
  });

  test('refreshes analytics and filters audit and delivery logs', async ({ page }) => {
    await clickTab(page, 'Analytics');
    await expect(page.getByRole('heading', { name: 'Campus Analytics' })).toBeVisible();
    const analyticsResponse = page.waitForResponse(
      (r) => r.url().includes('/api/analytics') && r.request().method() === 'GET'
    );
    await page.getByRole('button', { name: 'Refresh', exact: true }).click();
    await analyticsResponse;
    await expect(page.getByRole('button', { name: 'Refresh', exact: true })).toBeVisible();

    await clickTab(page, 'Audit Log');
    await expect(page.getByText('Created exam paper First Term Examination (Mathematics)')).toBeVisible();
    await page.locator('#audit-action').fill('fee.desk_payment');
    await page.locator('#audit-entity').selectOption('fee');
    const auditResponse = page.waitForResponse((r) => r.url().includes('/api/audit-logs'));
    await page.getByRole('button', { name: 'Load Logs', exact: true }).click();
    await auditResponse;
    await expect(page.getByText('Settled invoice INV-2026-001 via JazzCash')).toBeVisible();
    await expect(page.getByText('Created exam paper First Term Examination (Mathematics)')).toHaveCount(0);

    await clickTab(page, 'Deliveries');
    await expect(page.getByText('Notification Delivery Log')).toBeVisible();
    await expect(page.getByText('+923000000004')).toBeVisible();
    const deliveryResponse = page.waitForResponse(
      (r) => r.url().includes('/api/notifications/deliveries') && r.url().includes('status=failed')
    );
    await page.getByRole('button', { name: 'Failed', exact: true }).click();
    await deliveryResponse;
    await expect(page.getByText('user:e2e-student-1')).toBeVisible();
    await expect(page.getByText('+923000000004')).toHaveCount(0);
    await expect(page.getByText('email: Not configured')).toBeVisible();
  });

  test('exports, previews, and imports bulk CSV records', async ({ page }) => {
    await clickTab(page, 'Bulk CSV');
    await expect(page.getByRole('heading', { name: 'Bulk CSV Operations' })).toBeVisible();

    const templateDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download Template', exact: true }).click();
    expect((await templateDownload).suggestedFilename()).toBe('brightpath-students-template.csv');

    const exportDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV', exact: true }).click();
    const exported = await exportDownload;
    expect(exported.suggestedFilename()).toMatch(/^brightpath-students-\d{4}-\d{2}-\d{2}\.csv$/);

    await uploadBuffer(page.locator('#bulk-file'), 'students.csv', 'text/csv', CSV_STUDENTS);
    const previewResponse = page.waitForResponse(
      (r) => r.url().includes('/api/bulk/students') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Validate / Preview', exact: true }).click();
    await previewResponse;
    await expect(page.getByText(/Preview:/)).toBeVisible();
    await expect(page.getByText('2 rows — 1 valid')).toBeVisible();
    await expect(page.getByText('Row 3: Invalid email, Invalid section')).toBeVisible();

    const importResponse = page.waitForResponse(
      (r) => r.url().includes('/api/bulk/students') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Import CSV', exact: true }).click();
    await importResponse;
    await expect(page.getByText(/Import finished:/)).toBeVisible();
    await expect(page.getByText('1 created, 0 updated, 0 skipped')).toBeVisible();
    await expectToast(page, '1 created, 0 updated');
  });
});
