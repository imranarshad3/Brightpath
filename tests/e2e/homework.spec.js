const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, clickTab, expectToast, uploadBuffer, apiAs } = require('./helpers');

test.describe('homework attachments and submissions', () => {
  test.beforeEach(async ({ request }) => {
    await resetDb(request);
  });

  test('teacher manages attachments on homework', async ({ context, page }) => {
    await loginAs(context, 'teacher1');
    await page.goto('/teacher');
    await clickTab(page, 'Homework');

    await expect(page.getByRole('heading', { name: 'Homework & Assignments' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Homework Attachments' })).toBeVisible();
    await expect(page.getByText('Reading Worksheet.pdf')).toBeVisible();

    const hwCard = page.locator('.portal-soft').filter({ has: page.locator('#hw-file-e2e-hw-1') });
    await expect(hwCard).toBeVisible();
    await uploadBuffer(
      hwCard.locator('#hw-file-e2e-hw-1'),
      'Worksheet 2.pdf',
      'application/pdf',
      '%PDF-1.4 worksheet two'
    );

    const uploadResponse = page.waitForResponse(
      (r) => r.url().includes('/api/homework/e2e-hw-1/attachments') && r.request().method() === 'POST'
    );
    await hwCard.getByRole('button', { name: 'Upload Attachment', exact: true }).click();
    expect((await uploadResponse).status()).toBe(201);
    await expectToast(page, 'Attached Worksheet 2.pdf');
    await expect(hwCard.getByText('Worksheet 2.pdf')).toBeVisible();

    const attachmentRow = hwCard.locator('.row-item', { hasText: 'Worksheet 2.pdf' });
    const openResponse = page.waitForResponse((r) =>
      r.url().includes('/api/homework/attachments/download')
    );
    await attachmentRow.getByRole('button', { name: 'Open', exact: true }).click();
    expect((await openResponse).status()).toBe(200);

    const removeResponse = page.waitForResponse(
      (r) => r.url().includes('/api/homework/e2e-hw-1/attachments') && r.request().method() === 'DELETE'
    );
    await attachmentRow.getByRole('button', { name: 'Remove', exact: true }).click();
    expect((await removeResponse).ok()).toBeTruthy();
    await expectToast(page, 'Attachment removed');
    await expect(hwCard.getByText('Worksheet 2.pdf')).toHaveCount(0);

    const seededCard = page.locator('.portal-soft').filter({ has: page.locator('#hw-file-e2e-hw-2') });
    await expect(
      seededCard.getByRole('button', { name: /Open file · reading-answers\.pdf/ })
    ).toBeVisible();
  });

  test('student submits homework with a file and can undo it', async ({ context, page }) => {
    await loginAs(context, 'student1');
    await page.goto('/student/primary');

    await expect(page.getByRole('heading', { name: 'Examination Datesheet' })).toBeVisible();
    await expect(page.getByText('Mathematics: Multiplication Tables & Word Problems')).toBeVisible();
    await expect(page.getByText('Submitted file: reading-answers.pdf')).toBeVisible();
    await expect(page.getByText('Reading Worksheet.pdf')).toBeVisible();

    const hwRow = page.locator('.portal-soft').filter({ hasText: 'Multiplication Tables' });
    await expect(hwRow).toBeVisible();
    await expect(hwRow.getByRole('button', { name: 'Submit Work', exact: true })).toBeVisible();

    await uploadBuffer(
      hwRow.locator('input[aria-label="Homework attachment"]'),
      'my-answers.pdf',
      'application/pdf',
      '%PDF-1.4 student answers'
    );
    const submitButton = hwRow.getByRole('button', { name: 'Upload & Submit', exact: true });
    await expect(submitButton).toBeVisible();
    const submitResponse = page.waitForResponse(
      (r) => r.url().includes('/api/homework/e2e-hw-1/submit') && r.request().method() === 'POST'
    );
    await submitButton.click();
    expect((await submitResponse).status()).toBe(201);
    await expectToast(page, 'Homework submitted with attachment!');
    await expect(hwRow.getByText('Submitted', { exact: true })).toBeVisible();
    await expect(hwRow.getByText('Submitted file: my-answers.pdf')).toBeVisible();
    await expect(hwRow.getByText('reading-answers.pdf')).toHaveCount(0);

    const undoButton = hwRow.getByRole('button', { name: 'Undo Submit', exact: true });
    await expect(undoButton).toBeVisible();
    const undoResponse = page.waitForResponse(
      (r) => r.url().includes('/api/homework/e2e-hw-1') && r.request().method() === 'PATCH'
    );
    await undoButton.click();
    expect((await undoResponse).ok()).toBeTruthy();
    await expectToast(page, 'Marked back as Pending');
    await expect(hwRow.getByText('Pending', { exact: true })).toBeVisible();
    await expect(hwRow.getByRole('button', { name: 'Submit Work', exact: true })).toBeVisible();
  });

  test('primary homework cards keep titles clear of controls on narrow screens', async ({ context, page }) => {
    await loginAs(context, 'student1');
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/student/primary');

    await page.getByRole('navigation', { name: 'Student shortcuts' })
      .getByRole('link', { name: 'Homework' }).click();
    await expect(page).toHaveURL(/#quests$/);

    const task = page.locator('.homework-item').filter({ hasText: 'Multiplication Tables' });
    const title = await task.locator('strong').boundingBox();
    const input = await task.getByLabel('Homework attachment').boundingBox();
    const submit = await task.getByRole('button', { name: 'Submit Work' }).boundingBox();
    const card = await task.boundingBox();

    expect(title.y + title.height).toBeLessThanOrEqual(input.y);
    expect(input.x + input.width).toBeLessThanOrEqual(card.x + card.width);
    expect(submit.y).toBeGreaterThanOrEqual(input.y + input.height);
    expect(submit.height).toBeGreaterThanOrEqual(44);
  });

  test('downloads enforce ownership and authentication', async ({ request }) => {
    expect(
      (await request.get('/api/files/download?path=homework-submissions%2Fe2e-student-1%2Fe2e-hw-2%2Fseed.pdf')).status()
    ).toBe(401);

    const ownFile = await request.get(
      '/api/files/download?path=homework-submissions%2Fe2e-student-1%2Fe2e-hw-2%2Fseed.pdf',
      apiAs('student1')
    );
    expect(ownFile.status()).toBe(200);
    expect((await ownFile.json()).signedUrl).toContain('storage.mock');

    const otherStudent = await request.get(
      '/api/files/download?path=homework-submissions%2Fe2e-student-1%2Fe2e-hw-2%2Fseed.pdf',
      apiAs('student2')
    );
    expect(otherStudent.status()).toBe(403);

    const teacherAttachment = await request.get(
      '/api/homework/attachments/download?path=homework-attachments%2Fe2e-teacher-1%2Fe2e-hw-2%2Fseed.pdf',
      apiAs('student1')
    );
    expect(teacherAttachment.status()).toBe(200);

    const anonymousUpload = await request.post('/api/homework/e2e-hw-1/attachments', {
      multipart: {
        file: { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') },
      },
    });
    expect(anonymousUpload.status()).toBe(401);

    const parentUpload = await request.post(
      '/api/homework/e2e-hw-1/attachments',
      apiAs('parent1', {
        multipart: {
          file: { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') },
        },
      })
    );
    expect(parentUpload.status()).toBe(403);
  });
});
