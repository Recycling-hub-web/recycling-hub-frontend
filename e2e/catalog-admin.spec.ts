import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { apiLoginAs, loginAs } from './helpers/auth';
import { retireCatalog, seedCatalog } from './helpers/catalog';

/**
 * Admin "What we collect" catalog (/admin/catalog): category dialog, the
 * Item → Price → Review step form, active switch, keyboard reorder, and
 * staff's view-only access. Nothing can be deleted, so test data is
 * deactivated at the end instead.
 */

type ApiItem = {
  id: string;
  name: string;
  category: string;
  sort_order: number;
  is_active: boolean;
  price_working: string | null;
};

const apiItems = async (page: Page, categoryId: string) =>
  (
    (await (
      await page.request.get(`/api/v1/catalog/items/?category=${categoryId}`)
    ).json()) as ApiItem[]
  ).sort((a, b) => a.sort_order - b.sort_order);

test('admin adds a category and an item, edits the price, hides and reorders', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  await page.goto('/admin/catalog');
  await expect(
    page.getByRole('heading', { name: 'What we collect', exact: true }),
  ).toBeVisible();
  // New category in the dialog.
  const stamp = Date.now();
  const categoryName = `E2E Gadgets ${stamp}`;
  await page.getByRole('button', { name: 'New category', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('[data-field="name"] input').fill(categoryName);
  await dialog.locator('[data-field="icon"] select').selectOption('laptop');
  await dialog.getByRole('button', { name: 'Save category' }).click();
  await expect(dialog).toBeHidden();
  const categoryHeading = page.getByRole('heading', { name: categoryName });
  await expect(categoryHeading).toBeVisible();
  const categoryCard = page.locator('[data-catalog-category]').filter({
    has: categoryHeading,
  });
  const categories = (await (
    await page.request.get('/api/v1/catalog/categories/')
  ).json()) as { id: string; name: string }[];
  const categoryId = categories.find((c) => c.name === categoryName)!.id;

  // New item: Item → Price → Review & save.
  await categoryCard
    .getByRole('link', { name: `Add item to ${categoryName}` })
    .click();
  await expect(page).toHaveURL(/\/admin\/catalog\/items\/new\?category=/);
  const next = page.getByRole('button', { name: 'Continue', exact: true });
  await next.click();
  await expect(
    page.locator('[data-field="name"]').getByText('Name is required.'),
  ).toBeVisible();
  await page.locator('[data-field="name"] input').fill(`E2E Console ${stamp}`);
  await next.click();
  await page.locator('[data-field="price_working"] input').fill('-5');
  await next.click();
  await expect(
    page.locator('[data-field="price_working"]').getByText('Enter 0 or more.'),
  ).toBeVisible();
  await page.locator('[data-field="price_working"] input').fill('50');
  await page.locator('[data-field="price_not_working"] input').fill('8');
  await next.click();
  await expect(page.getByText('RM50 working · RM8 not working')).toBeVisible();
  await page.getByRole('button', { name: 'Save item', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/catalog$/);
  await expect(
    categoryCard.getByText('RM50 working · RM8 not working'),
  ).toBeVisible();

  // Second item via the API, so there's something to reorder.
  await page.request.post('/api/v1/catalog/items/', {
    data: { category: categoryId, name: `E2E Speaker ${stamp}` },
  });
  await page.reload();

  // Edit the price: Save stays off until something changes.
  const [console1] = await apiItems(page, categoryId);
  await page.goto(`/admin/catalog/items/${console1!.id}/edit`);
  await page.getByRole('button', { name: /Review & save/ }).click();
  const save = page.getByRole('button', { name: 'Save item', exact: true });
  await expect(save).toBeDisabled();
  await page.getByRole('button', { name: /Edit price/ }).click();
  await page.locator('[data-field="price_working"] input').fill('60');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await save.click();
  await expect(page).toHaveURL(/\/admin\/catalog$/);
  expect((await apiItems(page, categoryId))[0]!.price_working).toBe('60.00');

  // Reorder by keyboard: move the speaker above the console.
  const speakerHandle = categoryCard.getByRole('button', {
    name: `Move E2E Speaker ${stamp}`,
  });
  await speakerHandle.focus();
  // dnd-kit measures between steps, so give each key a moment.
  await page.keyboard.press('Space');
  await page.waitForTimeout(250);
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(250);
  await page.keyboard.press('Space');
  await expect
    .poll(async () => (await apiItems(page, categoryId)).map((i) => i.name))
    .toEqual([`E2E Speaker ${stamp}`, `E2E Console ${stamp}`]);

  // Hide the console with its switch.
  await categoryCard
    .getByRole('switch', { name: `Show E2E Console ${stamp} on the website` })
    .click();
  await expect
    .poll(
      async () =>
        (await apiItems(page, categoryId)).find((i) =>
          i.name.includes('Console'),
        )?.is_active,
    )
    .toBe(false);

  // Clean up: nothing can be deleted, so hide the category.
  const res = await page.request.patch(
    `/api/v1/catalog/categories/${categoryId}/`,
    { data: { is_active: false } },
  );
  expect(res.ok()).toBe(true);
});

test('staff can view the catalog but not change it', async ({
  page,
  playwright,
  baseURL,
}) => {
  // Staff can't add anything, so an admin session seeds what they see.
  const admin = await playwright.request.newContext({ baseURL });
  await apiLoginAs(admin, 'admin');
  const seeded = await seedCatalog(admin, `E2E Staff View ${Date.now()}`, [
    { name: 'E2E Monitor' },
  ]);

  await loginAs(page, 'qaStaff');
  await page.goto('/staff/catalog');
  await expect(
    page.getByRole('heading', { name: seeded.category.name, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'New item' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'New item' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Move / })).toHaveCount(0);
  await expect(page.getByRole('switch').first()).toBeDisabled();
  // The backend enforces it too.
  const res = await page.request.post('/api/v1/catalog/items/', {
    data: { category: seeded.category.id, name: 'Staff should not add this' },
  });
  expect(res.status()).toBe(403);

  await retireCatalog(admin, seeded);
  await admin.dispose();
});
