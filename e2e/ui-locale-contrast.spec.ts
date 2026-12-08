import { loadEnvConfig } from '@next/env';
import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { SignJWT } from 'jose';

import { APP_ORIGIN } from './helpers/origin';

loadEnvConfig(process.cwd());
const empty = {
  count: 0,
  results: [],
  next: null,
  previous: null,
  unread_count: 0,
};
const record = {
  id: 'locale-fixture',
  collection_request: {
    id: 'pickup',
    full_name: 'Test Customer',
    items_summary: 'Laptop',
    pickup_address: 'Kuala Lumpur',
  },
  driver: { id: 'driver', full_name: 'Test Driver', payout_ready: true },
  price: '1250.00',
  actual_amount: '1250.00',
  payment_method: 'bank_transfer',
  proof_of_payment: { file_key: 'mock-proof', url: '/mock.png' },
  reimbursement_proof: null,
  status: 'claimed',
  items: [],
  created_at: '2026-11-22T01:00:00Z',
};
async function finance(page: Page, context: BrowserContext) {
  const token = await new SignJWT({ role: 'accounting', token_type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('10m')
    .sign(
      new TextEncoder().encode(process.env.JWT_VERIFY_SECRET || 'test-only'),
    );
  await context.addCookies([
    { name: 'rh_access', value: token, url: APP_ORIGIN },
  ]);
  await page.route('**/api/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/accounts/me/'))
      return route.fulfill({
        json: {
          id: 'accountant',
          role: 'accounting',
          full_name: 'Test Accountant',
          email: 'test@example.com',
          profile_photo: null,
        },
      });
    if (path.endsWith('/finance/'))
      return route.fulfill({
        json: { ...empty, count: 40, results: [record], next: 'next' },
      });
    if (path.includes('/dashboard/'))
      return route.fulfill({
        status: 503,
        json: { detail: 'Synthetic unavailable dashboard' },
      });
    return route.fulfill({ json: empty });
  });
}

test('public BM preference leaves sign-in in English and keeps the return path', async ({
  page,
  context,
}) => {
  await page.route('**/api/v1/**', (r) =>
    r.fulfill({ status: 401, json: { detail: 'Not authenticated' } }),
  );
  await page.goto('/bm/request-pickup');
  await expect
    .poll(
      async () =>
        (await context.cookies()).find((c) => c.name === 'NEXT_LOCALE')?.value,
    )
    .toBe('bm');
  // Sign-in and the portal are English-only.
  await page.goto('/login?next=%2Faccounting%2Ffinance');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(
    page.getByRole('heading', { name: 'Sign in', exact: true }),
  ).toBeVisible();
  await page.locator('input[name="email"]').fill('draft@example.com');
  await expect(page.locator('input[name="email"]')).toHaveValue(
    'draft@example.com',
  );
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Sign in', exact: true }),
  ).toBeVisible();
  expect(page.url()).toContain('next=%2Faccounting%2Ffinance');
});

test('finance filters and the reimbursement dialog', async ({
  page,
  context,
}) => {
  await finance(page, context);
  await page.goto('/accounting/finance');
  await page
    .getByRole('searchbox', { name: 'Search finance records' })
    .fill('Test');
  await page.getByLabel('Created from (MYT)').fill('2026-11-01');
  await expect(
    page.getByRole('heading', { name: 'Finance Records', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('searchbox', { name: 'Search finance records' }),
  ).toHaveValue('Test');
  await expect(page.getByLabel('Created from (MYT)')).toHaveValue('2026-11-01');
  await expect(page.getByText('Page 1 of 4', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', {
      name: 'View finance record for Test Customer',
    }),
  ).toHaveAttribute('href', '/accounting/finance/locale-fixture');
  await expect(
    page.getByRole('table').getByText('Awaiting review', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', {
      name: 'Verify and reimburse Test Customer',
      exact: true,
    })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('button', { name: 'Cancel', exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByLabel('Reimbursement proof (optional)', { exact: true }),
  ).toBeAttached();
  await expect(dialog).toHaveAttribute('data-shown', 'true');
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toBeHidden();
});

test('mobile workspace menu fits the screen', async ({ page, context }) => {
  await finance(page, context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/accounting/finance');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close menu' }).click();
  await expect(
    page.getByRole('heading', { name: 'Finance Records', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('sign-in primary button and helper text meet normal-text contrast', async ({
  page,
}) => {
  await page.route('**/api/v1/**', (r) =>
    r.fulfill({ status: 401, json: { detail: 'Not authenticated' } }),
  );
  await page.goto('/login');
  const contrasts = await page
    .locator('button[type="submit"], p')
    .evaluateAll((elements) =>
      elements
        .filter((el) => el.textContent?.includes('Sign in'))
        .map((el) => {
          const c = getComputedStyle(el);
          const lum = (color: string) => {
            const values = (color.match(/[\d.]+/g) || [])
              .slice(0, 3)
              .map(Number)
              .map((v) => v / 255)
              .map((v) =>
                v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
              );
            return (
              values[0]! * 0.2126 + values[1]! * 0.7152 + values[2]! * 0.0722
            );
          };
          const fg = lum(c.color);
          let background = el;
          while (
            getComputedStyle(background).backgroundColor ===
              'rgba(0, 0, 0, 0)' &&
            background.parentElement
          )
            background = background.parentElement;
          const bg = lum(getComputedStyle(background).backgroundColor);
          return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
        }),
    );
  expect(contrasts.length).toBeGreaterThanOrEqual(2);
  for (const ratio of contrasts) expect(ratio).toBeGreaterThanOrEqual(4.5);
  await page.screenshot({
    path: 'audit-evidence/batch3-login-contrast.png',
    fullPage: true,
  });
});
