import { expect, test } from '@playwright/test';

import { apiLoginAs, loginAs } from './helpers/auth';
import type { SeededCatalog } from './helpers/catalog';
import { retireCatalog, seedCatalog } from './helpers/catalog';

/**
 * Public "What we collect" page (/devices), read from the catalog on
 * each request: tabs, item cards (photo + name, no prices), SEO
 * (one H1, canonical, BreadcrumbList + FAQPage JSON-LD), the nav link,
 * the old /pricing redirect, and the Malay version.
 */

test('an item saved in the admin shows on the public page, without its price', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const stamp = Date.now();
  const name = `E2E Workstation ${stamp}`;
  const seeded = await seedCatalog(page.request, `E2E Computers ${stamp}`, [
    { name, price_working: '50.00', price_not_working: '8.00' },
    { name: `E2E Laptops ${stamp}` },
  ]);
  const itemId = seeded.items[0]!.id;
  const tabName = seeded.category.name;

  await page.goto('/devices');
  const tab = page.getByRole('tab', { name: tabName });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  const panel = page.getByRole('tabpanel');
  const card = panel.getByRole('listitem').filter({ hasText: name });
  // Cards show only the photo and name — never the price.
  await expect(card).toContainText(name);
  await expect(card).not.toContainText('RM');
  // No photo: the placeholder still carries the item name.
  await expect(card.getByRole('img', { name })).toBeVisible();
  await expect(
    panel.getByRole('listitem').filter({ hasText: `E2E Laptops ${stamp}` }),
  ).toBeVisible();

  // Hidden in the admin → gone from the page.
  await page.request.patch(`/api/v1/catalog/items/${itemId}/`, {
    data: { is_active: false },
  });
  await page.reload();
  await page.getByRole('tab', { name: tabName }).click();
  await expect(page.getByText(name)).toHaveCount(0);
  await retireCatalog(page.request, seeded);
});

// The catalog starts empty, so the remaining tests share two categories.
test.describe('page structure', () => {
  const seeded: SeededCatalog[] = [];

  test.beforeAll(async ({ playwright, baseURL }) => {
    const admin = await playwright.request.newContext({ baseURL });
    await apiLoginAs(admin, 'admin');
    const stamp = Date.now();
    seeded.push(
      await seedCatalog(admin, `E2E Phones ${stamp}`, [{ name: 'E2E Phone' }]),
      await seedCatalog(admin, `E2E Screens ${stamp}`, [
        { name: 'E2E Screen' },
      ]),
    );
    await admin.dispose();
  });

  test.afterAll(async ({ playwright, baseURL }) => {
    const admin = await playwright.request.newContext({ baseURL });
    await apiLoginAs(admin, 'admin');
    await retireCatalog(admin, seeded[0]!);
    await retireCatalog(admin, seeded[1]!);
    await admin.dispose();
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

    // "All" comes first, is selected, and shows every category's items.
    const all = page.getByRole('tab', { name: 'All', exact: true });
    await expect(all).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab').first()).toHaveText('All');
    const panel = page.getByRole('tabpanel');
    await expect(panel.getByText('E2E Phone', { exact: true })).toBeVisible();
    await expect(panel.getByText('E2E Screen', { exact: true })).toBeVisible();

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
});
