const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, clickTab, expectToast, uploadBuffer, apiAs } = require('./helpers');

test.describe('messaging', () => {
  test.beforeEach(async ({ request }) => {
    await resetDb(request);
  });

  test('parent reads, replies to, and starts teacher conversations', async ({ context, page, request }) => {
    await loginAs(context, 'parent1');
    await page.goto('/parent');
    await clickTab(page, 'Messages');

    await expect(page.getByRole('heading', { name: 'Teacher Conversations' })).toBeVisible();
    await expect(page.getByText("Ali's progress update").first()).toBeVisible();
    await expect(page.getByText('1 new')).toBeVisible();
    await expect(
      page.getByText('Ali has been doing well in mathematics this term', { exact: false })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open attachment: progress-note.pdf' })).toBeVisible();

    const attachmentRes = await request.get(
      '/api/messages/attachment?path=message-attachments%2Fe2e-teacher-1%2Fseed-note.pdf',
      apiAs('parent1')
    );
    expect(attachmentRes.status()).toBe(200);
    expect((await attachmentRes.json()).signedUrl).toContain('storage.mock');

    const otherParentRes = await request.get(
      '/api/messages/attachment?path=message-attachments%2Fe2e-teacher-1%2Fseed-note.pdf',
      apiAs('parent2')
    );
    expect(otherParentRes.status()).toBe(403);

    const readResponse = page.waitForResponse(
      (r) => r.url().includes('/api/messages') && r.request().method() === 'PATCH'
    );
    await page.getByRole('button', { name: 'Mark read', exact: true }).click();
    expect((await readResponse).ok()).toBeTruthy();
    await expectToast(page, 'Conversation marked as read');
    await expect(page.getByText('0 unread')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark read', exact: true })).toHaveCount(0);

    const replyBox = page.locator('textarea[id^="reply-"]');
    await replyBox.fill('Thank you, we will practice at home.');
    const replyResponse = page.waitForResponse(
      (r) => r.url().includes('/api/messages') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Send Reply', exact: true }).click();
    expect((await replyResponse).status()).toBe(201);
    await expectToast(page, 'Message sent');
    await expect(page.getByText('Thank you, we will practice at home.')).toBeVisible();

    await page.locator('#msg-target').selectOption('e2e-student-3');
    await page.locator('#msg-subject').fill('Exam preparation query');
    await page.locator('#msg-body').fill('Could we discuss the upcoming physics exam?');
    await uploadBuffer(
      page.locator('[aria-label="Attach file"]'),
      'physics-query.pdf',
      'application/pdf',
      '%PDF-1.4 query'
    );
    const composeResponse = page.waitForResponse(
      (r) => r.url().includes('/api/messages') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Send Message', exact: true }).click();
    expect((await composeResponse).status()).toBe(201);
    await expectToast(page, 'Message sent');
    await expect(page.getByText('Could we discuss the upcoming physics exam?')).toBeVisible();
    await expect(page.getByText('Exam preparation query').first()).toBeVisible();
    await expect(page.getByText('Farah Naz').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open attachment: physics-query.pdf' })).toBeVisible();
  });

  test('teacher replies and attaches files to a parent conversation', async ({ context, page }) => {
    await loginAs(context, 'teacher1');
    await page.goto('/teacher');
    await clickTab(page, 'Parent Messages');

    await expect(page.getByRole('heading', { name: 'Parent Conversations' }).first()).toBeVisible();
    await expect(page.getByText('Rashid Raza').first()).toBeVisible();
    await expect(
      page.getByText('Thank you for the update. We will review it at home.')
    ).toBeVisible();

    const replyBox = page.locator('textarea[id^="reply-"]');
    await replyBox.fill('Feel free to call the school office if you have questions.');
    const replyResponse = page.waitForResponse(
      (r) => r.url().includes('/api/messages') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Send Reply', exact: true }).click();
    expect((await replyResponse).status()).toBe(201);
    await expectToast(page, 'Message sent');
    await expect(
      page.getByText('Feel free to call the school office if you have questions.')
    ).toBeVisible();

    await expect(page.locator('#msg-target')).toHaveValue('e2e-parent-1:e2e-student-1');
    await page.locator('#msg-subject').fill('Science worksheet');
    await page.locator('#msg-body').fill('Please review the attached worksheet with Ali.');
    await uploadBuffer(
      page.locator('[aria-label="Attach file"]'),
      'worksheet.pdf',
      'application/pdf',
      '%PDF-1.4 worksheet'
    );

    const composeResponse = page.waitForResponse(
      (r) => r.url().includes('/api/messages') && r.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Send Message', exact: true }).click();
    expect((await composeResponse).status()).toBe(201);
    await expectToast(page, 'Message sent');
    await expect(
      page.getByText('Please review the attached worksheet with Ali.')
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open attachment: worksheet.pdf' })).toBeVisible();
  });

  test('messaging API rejects anonymous and student sends', async ({ request }) => {
    expect((await request.get('/api/messages')).status()).toBe(401);
    const studentSend = await request.post(
      '/api/messages',
      apiAs('student1', {
        multipart: {
          body: 'Not allowed',
          recipientId: 'e2e-teacher-1',
        },
      })
    );
    expect(studentSend.status()).toBe(403);
  });
});
