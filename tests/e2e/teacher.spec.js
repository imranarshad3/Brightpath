const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, clickTab, expectToast } = require('./helpers');

test.describe('teacher workflows', () => {
  test.beforeEach(async ({ context, page, request }) => {
    await resetDb(request);
    await loginAs(context, 'teacher1');
  });

  test('teacher sees navigation and can assign homework', async ({ page }) => {
    await page.goto('/teacher');
    await expect(page.getByRole('heading', { name: 'Teacher Workspace' })).toBeVisible();

    const nav = page.getByRole('navigation', { name: 'Dashboard navigation' });
    for (const label of [
      'Teacher Home',
      'My Classes',
      'Homework',
      'Enter Marks',
      'Lectures & Notes',
      'Parent Messages',
      'Exam Datesheet',
    ]) {
      await expect(nav.getByRole('button', { name: label, exact: true })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: 'Mark Attendance', exact: true })).toHaveAttribute(
      'href',
      '/teacher/attendance'
    );
    await expect(nav.getByRole('link', { name: 'Timetable', exact: true })).toHaveAttribute(
      'href',
      '/timetable'
    );
    await expect(nav.getByRole('link', { name: 'Settings', exact: true })).toHaveAttribute(
      'href',
      '/profile'
    );

    await page.getByRole('button', { name: 'Assign Homework', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Assign New Homework' })).toBeVisible();
    await dialog.locator('#hw-sec').selectOption('Primary');
    await dialog.locator('#hw-cls').fill('Class 4-A');
    await dialog.locator('#hw-sub').fill('English');
    await dialog.locator('#hw-due').fill('2026-12-30');
    await dialog
      .locator('#hw-title')
      .fill('Write a paragraph about your favourite book');

    const assignResponse = page.waitForResponse(
      (r) => r.url().endsWith('/api/homework') && r.request().method() === 'POST'
    );
    await dialog.getByRole('button', { name: 'Assign Homework', exact: true }).click();
    const createdRes = await assignResponse;
    expect(createdRes.status()).toBe(201);
    const createdBody = await createdRes.json();
    await expectToast(page, 'Homework assigned and synced to student portals!');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await clickTab(page, 'Homework');
    await expect(
      page.locator('tr', { hasText: 'Write a paragraph about your favourite book' })
    ).toBeVisible();
    await expect(
      page.locator('.portal-soft').filter({ has: page.locator(`#hw-file-${createdBody.homework.id}`) })
    ).toBeVisible();

    await contextPageRefresh(page);
  });

  test('teacher edits student marks in the gradebook', async ({ page }) => {
    await page.goto('/teacher');
    await clickTab(page, 'Enter Marks');
    await expect(page.getByRole('heading', { name: 'Gradebook & Marks Entry' })).toBeVisible();

    const row = page
      .locator('tr', { hasText: 'Ali Raza' })
      .filter({ hasText: 'Mathematics' });
    await expect(row).toBeVisible();
    await expect(row).toContainText('94/100');
    await row.getByRole('button', { name: 'Edit', exact: true }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Update Student Marks' })).toBeVisible();
    await dialog.locator('#mk-score').fill('98');
    const updateResponse = page.waitForResponse(
      (r) => r.url().includes('/api/results/e2e-res-1') && r.request().method() === 'PATCH'
    );
    await dialog.getByRole('button', { name: 'Save Marks', exact: true }).click();
    expect((await updateResponse).ok()).toBeTruthy();
    await expectToast(page, 'Saved marks for Ali Raza (98/100)');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(row).toContainText('98/100');
  });

  test('teacher marks attendance and saves the register', async ({ page }) => {
    await page.goto('/teacher/attendance');
    await expect(page.getByRole('heading', { name: 'Mark Attendance' })).toBeVisible();

    await page.getByLabel('Attendance Date').fill('2026-12-21');
    await page.getByRole('button', { name: 'Mark All Present', exact: true }).click();
    await expectToast(page, /Marked all \d+ filtered students Present/);

    const aliAttendance = page.getByRole('group', { name: 'Attendance for Ali Raza' });
    await aliAttendance.getByRole('button', { name: 'A', exact: true }).click();
    await expect(aliAttendance.getByRole('button', { name: 'A', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    const saveResponse = page.waitForResponse(
      (r) => r.url().endsWith('/api/attendance') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Save Attendance', exact: true }).click();
    expect((await saveResponse).ok()).toBeTruthy();
    await expectToast(page, /Saved attendance for .*: 1 Present, 1 Absent, 0 Late/);
  });
});

async function contextPageRefresh(page) {
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Teacher Workspace' })).toBeVisible();
}
