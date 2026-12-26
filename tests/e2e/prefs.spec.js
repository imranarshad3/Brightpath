const { test, expect } = require('@playwright/test');
const { resetDb, loginAs } = require('./helpers');

test.describe('preferences and profile', () => {
  test.beforeEach(async ({ context, page, request }) => {
    await resetDb(request);
    await loginAs(context, 'teacher1');
    await page.goto('/profile');
    await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();
  });

  test('student avatar opens the account page across screen sizes', async ({ context, page }) => {
    test.setTimeout(120_000);
    await loginAs(context, 'student1');
    for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/student/primary', { waitUntil: 'domcontentloaded' });
      const avatar = page.locator('.header-user');
      await expect(avatar).toHaveAccessibleName('Account');
      await avatar.click();
      await expect(page).toHaveURL(/\/profile$/);
      await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();
      await expect(page.getByText('Primary (PG – Class 4)', { exact: true })).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      if (process.env.BRIGHTPATH_PROFILE_SCREENSHOTS && [390, 768, 1440].includes(width)) {
        await page.screenshot({ path: `${process.env.BRIGHTPATH_PROFILE_SCREENSHOTS}/account-${width}.png`, animations: 'disabled' });
      }
    }
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/student\/primary$/);
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/student/primary', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.header-user')).toBeVisible();
    await page.locator('.mobile-menu-btn').click();
    await expect(page.locator('.mobile-menu-btn')).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#mobile-drawer').getByRole('link', { name: 'Account', exact: true }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.locator('#mobile-drawer')).toHaveCount(0);
  });

  test('header toggles dark mode with a persisted preference', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Dark mode', exact: true });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Dark mode', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await page.getByRole('button', { name: 'Dark mode', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('language switches between English and Urdu with RTL layout', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.getByRole('button', { name: 'اردو', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
    await expect(page.getByRole('heading', { name: 'میری پروفائل' })).toBeVisible();

    const headerToggle = page.locator('button.lang');
    await expect(headerToggle).toContainText('اردو / EN');
    await headerToggle.click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();

    // Header language toggle also works in the other direction.
    await headerToggle.click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
    await page.getByRole('button', { name: 'English', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();
  });

  test('profile edit saves details and logout asks for confirmation', async ({ page }) => {
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Edit Profile' })).toBeVisible();
    await dialog.locator('#prof-name').fill('Hina Tariq Updated');
    await dialog.locator('#prof-phone').fill('+92 300 1112223');

    const updateResponse = page.waitForResponse(
      (r) => r.url().endsWith('/api/me') && r.request().method() === 'PATCH'
    );
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    expect((await updateResponse).ok()).toBeTruthy();
    await expect(page.getByTestId('toast')).toContainText('Profile details updated!');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Hina Tariq Updated' })).toBeVisible();

    await page.getByRole('button', { name: 'Log Out', exact: true }).click();
    const confirm = page.getByRole('dialog');
    await expect(confirm.getByRole('heading', { name: 'Log out of BrightPath?' })).toBeVisible();
    await confirm.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.getByRole('button', { name: 'Log Out', exact: true }).click();
    const confirmAgain = page.getByRole('dialog');
    const signedOut = page.waitForResponse(
      (r) => r.request().resourceType() === 'document' && new URL(r.url()).pathname === '/'
    );
    await confirmAgain.getByRole('button', { name: 'Log Out', exact: true }).click();
    await signedOut;
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/sign-in/);
  });
});
