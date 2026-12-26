const { test, expect } = require('@playwright/test');
const { resetDb, loginAs, apiAs } = require('./helpers');

test.describe('authentication and role routing', () => {
  test.beforeEach(async ({ request }) => {
    await resetDb(request);
  });

  test('redirects anonymous visitors from protected pages to sign-in', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/sign-in\?redirect_url=/);
    await expect(page.getByText('Sign in to BrightPath')).toBeVisible();
  });

  test('switches between login portals without changing account access', async ({ context, page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/sign-in$/);
    const portals = page.getByRole('group', { name: 'Choose your portal' });
    const student = portals.getByRole('radio', { name: 'Student', exact: true });
    await expect(student).toBeChecked();
    await expect(student).toBeEnabled();
    await student.press('ArrowRight');
    await expect(portals.getByRole('radio', { name: 'Teacher', exact: true })).toBeChecked();
    await expect(portals.getByText('Manage classes, assignments and attendance.')).toBeVisible();

    await portals.getByText('Admin', { exact: true }).click();
    await expect(portals.getByRole('radio', { name: 'Admin', exact: true })).toBeChecked();
    await expect(portals.getByText('Manage student records, staff and admissions.')).toBeVisible();
    await loginAs(context, 'student1');
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/student\/primary$/);
  });

  const roleHomes = [
    ['admin', '/admin', 'Welcome Back, Admin!'],
    ['principal', '/principal', 'Principal Executive Portal'],
    ['accountant', '/accountant', 'Accountant Portal'],
    ['teacher1', '/teacher', 'Teacher Workspace'],
    ['parent1', '/parent', 'Assalam o Alaikum, Rashid'],
    ['student1', '/student/primary', 'Assalam o Alaikum, Ali'],
    ['student2', '/student/middle', 'Welcome Back, Sara!'],
    ['student3', '/student/secondary', 'Welcome Back, Ahmed!'],
  ];

  for (const [key, path, heading] of roleHomes) {
    test(`${key} lands on ${path}`, async ({ context, page }) => {
      await loginAs(context, key);
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${path.replace('/', '\\/')}$`));
      await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
    });
  }

  test('redirects cross-role visits to the signed-in user home', async ({ context, page }) => {
    await loginAs(context, 'parent1');
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/parent$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Assalam o Alaikum, Rashid');

    await context.clearCookies();
    await loginAs(context, 'teacher1');
    await page.goto('/principal');
    await expect(page).toHaveURL(/\/teacher$/);

    await context.clearCookies();
    await loginAs(context, 'student1');
    await page.goto('/student/middle');
    await expect(page).toHaveURL(/\/student\/primary$/);

    await context.clearCookies();
    await loginAs(context, 'accountant');
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/accountant$/);
  });

  test('API routes enforce authentication and role boundaries', async ({ request }) => {
    const base = '/api';

    // Anonymous calls never leak data.
    expect((await request.get(`${base}/messages`)).status()).toBe(401);
    expect((await request.get(`${base}/exams`)).status()).toBe(401);
    expect((await request.post(`${base}/fees/pay`, { data: {} })).status()).toBe(401);

    // Exam management is admin/principal only.
    const examPayload = {
      examName: 'Unauthorized Quiz',
      subject: 'English',
      examDate: '2026-12-29',
      section: 'Primary',
    };
    expect(
      (await request.post(`${base}/exams`, apiAs('teacher1', { data: examPayload }))).status()
    ).toBe(403);
    expect(
      (await request.post(`${base}/exams`, apiAs('parent1', { data: examPayload }))).status()
    ).toBe(403);

    // Finance ledger recording is staff-finance only.
    expect(
      (
        await request.post(
          `${base}/fees/pay`,
          apiAs('parent1', { data: { invoiceId: 'e2e-fee-pending-1', paymentMethod: 'JazzCash' } })
        )
      ).status()
    ).toBe(403);

    // Administration endpoints are restricted.
    expect((await request.get(`${base}/audit-logs`, apiAs('teacher1'))).status()).toBe(403);
    expect(
      (await request.get(`${base}/notifications/deliveries`, apiAs('parent1'))).status()
    ).toBe(403);
    expect((await request.get(`${base}/analytics`, apiAs('parent1'))).status()).toBe(403);
    expect((await request.get(`${base}/analytics`, apiAs('accountant'))).status()).toBe(200);
    expect(
      (
        await request.post(
          `${base}/profiles`,
          apiAs('accountant', { data: { role: 'student', name: 'Blocked Student' } })
        )
      ).status()
    ).toBe(403);
    expect((await request.get(`${base}/bulk/students`, apiAs('parent1'))).status()).toBe(403);

    // Classroom/messaging mutations respect role checks.
    expect(
      (
        await request.post(
          `${base}/messages`,
          apiAs('student1', {
            data: { body: 'Not allowed', recipientId: 'e2e-teacher-1' },
          })
        )
      ).status()
    ).toBe(403);
    expect(
      (
        await request.post(
          `${base}/attendance`,
          apiAs('parent1', {
            data: { date: '2026-12-20', records: { 'e2e-student-1': 'P' } },
          })
        )
      ).status()
    ).toBe(403);
    expect(
      (
        await request.post(
          `${base}/homework/e2e-hw-1/attachments`,
          apiAs('parent1', { multipart: { file: { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') } } })
        )
      ).status()
    ).toBe(403);
    expect(
      (
        await request.patch(
          `${base}/results/e2e-res-1`,
          apiAs('parent1', { data: { marks: 100 } })
        )
      ).status()
    ).toBe(403);
  });
});
