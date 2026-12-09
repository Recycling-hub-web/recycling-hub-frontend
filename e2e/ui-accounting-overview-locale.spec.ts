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
const stats = {
  unverified_records: 1234,
  amount_pending: '12345.67',
  amount_reimbursed_this_month: '8901.23',
  finance_status_counts: {
    pending: 1,
    claimed: 1234,
    verified: 2,
    reimbursed: 3,
  },
};
async function setup(
  page: Page,
  context: BrowserContext,
  options: { gate?: Promise<void>; fail?: boolean; emptyVolume?: boolean } = {},
) {
  const token = await new SignJWT({ role: 'accounting', token_type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('10m')
    .sign(
      new TextEncoder().encode(process.env.JWT_VERIFY_SECRET || 'test-only'),
    );
  await context.addCookies([
    { name: 'rh_access', value: token, url: APP_ORIGIN },
    { name: 'NEXT_LOCALE', value: 'bm', url: APP_ORIGIN },
  ]);
  const requests: URL[] = [];
  // With `fail`, each endpoint fails until the test recovers it — not
  // just the first call, since dev mode runs effects (and fetches) twice.
  const failing = { stats: !!options.fail, volume: !!options.fail };
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/accounts/me/'))
      return route.fulfill({
        json: {
          id: 'accountant',
          role: 'accounting',
          full_name: 'Paid Accountant',
          email: 'test@example.com',
          phone_number: '0123456789',
          profile_photo: null,
          profile: {
            employee_id: '000123',
            department: 'Accounting',
            position: 'Driver',
            joining_date: '2026-08-01',
          },
        },
      });
    if (url.pathname.endsWith('/dashboard/accounting/')) {
      await options.gate;
      if (failing.stats)
        return route.fulfill({
          status: 503,
          json: { detail: 'Synthetic failure' },
        });
      return route.fulfill({ json: stats });
    }
    if (url.pathname.endsWith('/dashboard/accounting/volume/')) {
      requests.push(url);
      await options.gate;
      if (failing.volume)
        return route.fulfill({
          status: 503,
          json: { detail: 'Synthetic failure' },
        });
      return route.fulfill({
        json: {
          range: url.searchParams.get('range') || 'custom',
          from: url.searchParams.get('from') || '2026-08-01',
          to: url.searchParams.get('to') || '2026-08-31',
          interval: 'day',
          total: options.emptyVolume ? 0 : 1234,
          points: options.emptyVolume
            ? []
            : [{ date: '2026-08-01', count: 1234 }],
        },
      });
    }
    return route.fulfill({ json: empty });
  });
  const recover = (endpoint: keyof typeof failing) => {
    failing[endpoint] = false;
  };
  return Object.assign(requests, { recover });
}

test('accounting dashboard shows totals and keeps a custom date range across reloads', async ({
  page,
  context,
}) => {
  const requests = await setup(page, context);
  await page.goto('/accounting');
  await expect(
    page.getByRole('heading', { name: 'Welcome, Paid', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Amount pending', { exact: true })).toBeVisible();
  await expect(page.getByText(/RM\s*12,345\.67/)).toBeVisible();
  await expect(
    page.getByText('Awaiting review', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Custom', exact: true }).click();
  await page.getByLabel('From', { exact: false }).fill('2026-08-01');
  await page.getByLabel('To', { exact: false }).fill('2026-08-31');
  await expect
    .poll(() => requests.at(-1)?.searchParams.get('from'))
    .toBe('2026-08-01');
  await expect(page.getByText(/1 Aug 2026.*31 Aug 2026.*daily/)).toBeVisible();
  const grid = page.getByTestId('overview-stat-grid');
  await expect(grid.locator(':scope > a')).toHaveCount(3);
  expect(
    await grid.evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length,
    ),
  ).toBe(3);
  expect(
    await page
      .getByText(/RM\s*12,345\.67/)
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.screenshot({
    path: 'audit-evidence/batch5-accounting-bm-desktop.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('combobox', { name: 'Date range' })).toHaveValue(
    'custom',
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'audit-evidence/batch5-accounting-bm-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Date range' })).toHaveValue(
    'custom',
  );
});

test('accounting loading shows chart status and skeletons before authoritative totals', async ({
  page,
  context,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await setup(page, context, { gate });
  try {
    await page.goto('/accounting');
    await expect(
      page.getByRole('status', { name: 'Loading chart' }),
    ).toHaveCount(2);
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(3);
    await expect(page.getByText(/RM\s*0\.00/)).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.getByText(/RM\s*12,345\.67/)).toBeVisible();
});

test('accounting totals and chart failures retry independently and show empty-chart copy', async ({
  page,
  context,
}) => {
  const { recover } = await setup(page, context, {
    fail: true,
    emptyVolume: true,
  });
  await page.goto('/accounting');
  await expect(
    page.getByText('Could not load accounting totals.', { exact: true }),
  ).toHaveCount(4);
  await expect(
    page.getByText("Couldn't load volume.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/RM\s*0\.00/)).toHaveCount(0);
  recover('stats');
  await page
    .getByRole('button', { name: 'Retry', exact: true })
    .first()
    .click();
  await expect(page.getByText(/RM\s*12,345\.67/)).toBeVisible();
  recover('volume');
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(
    page.getByText('No reimbursements in this range.', { exact: true }),
  ).toBeVisible();
});
