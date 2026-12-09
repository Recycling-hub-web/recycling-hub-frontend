import { expect, test } from '@playwright/test';

import { loginAs } from './helpers/auth';

/**
 * Public "What we collect" page (/devices), read from the catalog on
 * each request: tabs, item cards with "Up to …" or "Get a quote", SEO
 * (one H1, canonical, BreadcrumbList + FAQPage JSON-LD), the nav link,
 * the old /pricing redirect, and the Malay version.
 */

test('a price saved in the admin shows on the public page', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const categories = (await (
    await page.request.get('/api/v1/catalog/categories/')
  ).json()) as { id: string; slug: string }[];
  const computers = categories.find((c) => c.slug === 'computers')!;
  const name = `E2E Workstation ${Date.now()}`;
  const res = await page.request.post('/api/v1/catalog/items/', {
    data: {
      category: computers.id,
      name,
      price_working: '50.00',
      price_not_working: '8.00',
    },
  });
  expect(res.ok()).toBe(true);
  const itemId = (await res.json()).id as string;

  await page.goto('/devices');
  const tab = page.getByRole('tab', { name: 'Computers' });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  const panel = page.getByRole('tabpanel');
  const card = panel.getByRole('listitem').filter({ hasText: name });
  await expect(card).toContainText('Up to RM50 (working) / RM8 (not working)');
  // No photo: the placeholder still carries the item name.
  await expect(card.getByRole('img', { name })).toBeVisible();
  // Seeded items have no price yet.
  await expect(
    panel.getByRole('listitem').filter({ hasText: 'Laptops' }),
  ).toContainText('Get a quote');

  // Hidden in the admin → gone from the page.
  await page.request.patch(`/api/v1/catalog/items/${itemId}/`, {
    data: { is_active: false },
  });
  await page.reload();
  await page.getByRole('tab', { name: 'Computers' }).click();
  await expect(page.getByText(name)).toHaveCount(0);
});

test('tabs, SEO and links', async ({ page }) => {
  await page.goto('/devices');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(
    'Recycle your old electronics and electrical appliances',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/devices$/,
  );
  const schema = JSON.parse(
    (await page.locator('#devices-schema').textContent()) ?? '{}',
  ) as { '@graph': { '@type': string; mainEntity?: unknown[] }[] };
  const types = schema['@graph'].map((node) => node['@type']);
  expect(types).toEqual(['BreadcrumbList', 'FAQPage']);
  expect(schema['@graph'][1]!.mainEntity).toHaveLength(4);

  // Arrow keys move between category tabs.
  const first = page.getByRole('tab').first();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab').nth(1)).toBeFocused();
  await expect(page.getByRole('tab').nth(1)).toHaveAttribute(
    'aria-selected',
    'true',
  );

  await expect(
    page.getByRole('link', { name: 'Book a free pickup' }).first(),
  ).toHaveAttribute('href', '/request-pickup');
  await expect(
    page.getByRole('link', { name: 'Get a business quote' }).first(),
  ).toHaveAttribute('href', '/request-quote');
  await expect(
    page.getByRole('link', { name: 'Send us a photo on WhatsApp' }),
  ).toHaveAttribute('href', /wa\.me\/601167663035/);

  // Main nav, and the old Prices page now points here.
  // (Checked by href: clicking can beat hydration on the dev server.)
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(
    page
      .getByRole('navigation')
      .getByRole('link', { name: 'Accepted Devices', exact: true })
      .first(),
  ).toHaveAttribute('href', '/devices');
  await page.goto('/pricing');
  await expect(page).toHaveURL(/\/devices$/);
});

test('the Malay page', async ({ page }) => {
  await page.goto('/bm/devices');
  await expect(page.locator('h1')).toHaveText(
    'Kitar semula elektronik dan perkakas elektrik lama anda',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/bm\/devices$/,
  );
  await expect(page.getByRole('tablist')).toBeVisible();
});
