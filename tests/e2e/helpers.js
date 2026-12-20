const { expect } = require('@playwright/test');

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3137';
const E2E_COOKIE = 'bp_e2e_user';

/** Reset the hermetic in-memory database between tests. */
async function resetDb(request) {
  const res = await request.post(`${BASE_URL}/api/e2e/reset`);
  expect(res.ok(), 'E2E reset endpoint should respond 200').toBeTruthy();
}

/** Attach the fixture-session cookie so server and client shims see a user. */
async function loginAs(context, key) {
  await context.addCookies([
    {
      name: E2E_COOKIE,
      value: key,
      url: BASE_URL,
      httpOnly: false,
      sameSite: 'Lax',
    },
  ]);
}

/** Build request options carrying a fixture identity (or none). */
function apiAs(key, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (key) headers.cookie = `${E2E_COOKIE}=${key}`;
  return { ...options, headers };
}

/** Click a DashboardLayout sidebar tab (button) by its visible label. */
async function clickTab(page, label) {
  const nav = page.getByRole('navigation', { name: 'Dashboard navigation' });
  await nav.getByRole('button', { name: label, exact: true }).click();
}

/** Click a DashboardLayout sidebar link by its visible label. */
async function clickNavLink(page, label) {
  const nav = page.getByRole('navigation', { name: 'Dashboard navigation' });
  await nav.getByRole('link', { name: label, exact: true }).click();
}

/** Assert the app toast contains the expected text. */
async function expectToast(page, text) {
  const toast = page.getByTestId('toast');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText(text);
}

/** Upload an in-memory file to a file input. */
async function uploadBuffer(locator, name, mimeType, content) {
  await locator.setInputFiles({
    name,
    mimeType,
    buffer: Buffer.from(content),
  });
}

module.exports = {
  BASE_URL,
  E2E_COOKIE,
  resetDb,
  loginAs,
  apiAs,
  clickTab,
  clickNavLink,
  expectToast,
  uploadBuffer,
};
