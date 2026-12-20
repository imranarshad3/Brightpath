const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, clickTab, expectToast, apiAs } = require('./helpers');

test.describe('exam datesheet', () => {
  test.beforeEach(async ({ request }) => {
    await resetDb(request);
  });

  test('admin creates, edits, and deletes an exam paper', async ({ context, page }) => {
    await loginAs(context, 'admin');
    await page.goto('/admin');
    await clickTab(page, 'Exams');

    await expect(page.getByRole('heading', { name: 'Examination Datesheet' })).toBeVisible();
    await expect(page.locator('tr', { hasText: 'First Term Examination' })).toBeVisible();

    await page.getByRole('button', { name: 'Add Exam Paper', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Add Exam Paper' })).toBeVisible();
    await dialog.locator('#ex-name').fill('Mid Term English');
    await dialog.locator('#ex-name-ur').fill('مڈ ٹرم انگریزی');
    await dialog.locator('#ex-sub').fill('English');
    await dialog.locator('#ex-sub-ur').fill('انگریزی');
    await dialog.locator('#ex-date').fill('2026-12-30');
    await dialog.locator('#ex-sec').selectOption('Primary');
    await dialog.locator('#ex-start').fill('09:00');
    await dialog.locator('#ex-end').fill('11:00');
    await dialog.locator('#ex-class').fill('Class 4-B');
    await dialog.locator('#ex-room').fill('Hall C');
    await dialog.locator('#ex-ins').fill('Bring pencils and an eraser.');
    await dialog.locator('#ex-ins-ur').fill('پنسل اور ربڑ ساتھ لائیں۔');

    const createResponse = page.waitForResponse(
      (r) => r.url().includes('/api/exams') && r.request().method() === 'POST'
    );
    await dialog.getByRole('button', { name: 'Save Exam', exact: true }).click();
    expect((await createResponse).status()).toBe(201);
    await expectToast(page, 'Exam datesheet entry saved');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    let row = page.locator('tr', { hasText: 'Mid Term English' });
    await expect(row).toBeVisible();
    await expect(row).toContainText('Hall C');
    await expect(row).toContainText('Class 4-B');

    await row.getByRole('button', { name: 'Edit', exact: true }).click();
    const editDialog = page.getByRole('dialog');
    await expect(editDialog.getByRole('heading', { name: 'Edit Exam Paper' })).toBeVisible();
    await editDialog.locator('#ex-name').fill('Mid Term English Updated');
    const editResponse = page.waitForResponse(
      (r) => r.url().includes('/api/exams') && r.request().method() === 'PATCH'
    );
    await editDialog.getByRole('button', { name: 'Save Exam', exact: true }).click();
    expect((await editResponse).ok()).toBeTruthy();
    await expectToast(page, 'Exam datesheet entry saved');
    await expect(page.locator('tr', { hasText: 'Mid Term English Updated' })).toBeVisible();
    await expect(page.getByText('Mid Term English', { exact: true })).toHaveCount(0);

    row = page.locator('tr', { hasText: 'Mid Term English Updated' });
    const deleteResponse = page.waitForResponse(
      (r) => r.url().includes('/api/exams') && r.request().method() === 'DELETE'
    );
    await row.getByRole('button', { name: 'Delete', exact: true }).click();
    expect((await deleteResponse).ok()).toBeTruthy();
    await expectToast(page, 'Exam entry removed');
    await expect(page.getByText('Mid Term English Updated')).toHaveCount(0);
  });

  test('teachers, parents, and students see read-only datesheets', async ({ context, page }) => {
    await loginAs(context, 'teacher1');
    await page.goto('/teacher');
    await clickTab(page, 'Exam Datesheet');
    await expect(page.getByRole('heading', { name: 'Examination Datesheet' })).toBeVisible();
    await expect(page.locator('tr', { hasText: 'First Term Examination' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add Exam Paper' })).toHaveCount(0);
    await expect(page.locator('.portal-panel').getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(page.locator('.portal-panel').getByRole('button', { name: 'Delete' })).toHaveCount(0);

    await context.clearCookies();
    await loginAs(context, 'parent1');
    await page.goto('/parent');
    await clickTab(page, 'Exam Datesheet');
    await expect(page.getByRole('heading', { name: 'Examination Datesheet' })).toBeVisible();
    await expect(page.locator('tr', { hasText: 'First Term Examination' })).toBeVisible();
    await expect(page.locator('tr', { hasText: 'Mid-Term Examination' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add Exam Paper' })).toHaveCount(0);

    await context.clearCookies();
    await loginAs(context, 'student1');
    await page.goto('/student/primary');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Assalam o Alaikum, Ali');
    await expect(page.getByRole('heading', { name: 'Examination Datesheet' })).toBeVisible();
    await expect(page.locator('tr', { hasText: 'First Term Examination' })).toBeVisible();
    await expect(page.getByText('Mid-Term Examination')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Add Exam Paper' })).toHaveCount(0);
  });

  test('exam API scopes results by audience', async ({ request }) => {
    const anonymous = await request.get('/api/exams');
    expect(anonymous.status()).toBe(401);

    const teacherRes = await request.get('/api/exams', apiAs('teacher1'));
    expect(teacherRes.status()).toBe(200);
    const teacherBody = await teacherRes.json();
    const teacherIds = teacherBody.exams.map((e) => e.id);
    expect(teacherIds).toContain('e2e-exam-1');
    expect(teacherIds).toContain('e2e-exam-4');
    expect(teacherIds).not.toContain('e2e-exam-2');

    const studentRes = await request.get('/api/exams', apiAs('student3'));
    expect(studentRes.status()).toBe(200);
    const studentIds = (await studentRes.json()).exams.map((e) => e.id);
    expect(studentIds).toContain('e2e-exam-2');
    expect(studentIds).toContain('e2e-exam-4');
    expect(studentIds).not.toContain('e2e-exam-1');
  });
});
