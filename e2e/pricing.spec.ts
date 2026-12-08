import { expect, test } from '@playwright/test';

import { loginAs } from './helpers/auth';

/**
 * Website Prices page: an admin sets guide prices on a material category
 * (edit page), they show on its details page, and the public /pricing
 * page lists the item until it is deactivated.
 */

test('admin prices flow from the category edit page to the public Prices page', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const name = `E2E Priced ${Date.now()}`;
  const res = await page.request.post('/api/v1/categories/', {
    data: { name, module: 'materials', allowed_quantity_units: ['unit'] },
  });
  expect(res.ok()).toBe(true);
  const id = (await res.json()).id as string;

  // Not listed until it has a scrap price.
  await page.goto('/pricing');
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);

  await page.goto(`/admin/categories/${id}/edit`);
  const save = page.getByRole('button', { name: 'Save changes', exact: true });
  await expect(save).toBeDisabled();
  await page.locator('[data-field="scrap_price"] input').fill('12.50');
  await page.locator('[data-field="working_price_min"] input').fill('300');
  await page.locator('[data-field="working_price_max"] input').fill('20');
  await save.click();
  // "From" higher than "up to" stays on the page with an inline error.
  await expect(
    page
      .locator('[data-field="working_price_min"]')
      .getByText("Can't be higher than the up-to price."),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/edit$/);

  await page.locator('[data-field="working_price_min"] input').fill('20');
  await page.locator('[data-field="working_price_max"] input').fill('300');
  await save.click();
  await expect(page).toHaveURL(new RegExp(`/admin/categories/${id}$`));
  await expect(page.getByText('RM12.50', { exact: true })).toBeVisible();
  await expect(page.getByText('RM20.00–300.00', { exact: true })).toBeVisible();

  await page.goto('/pricing');
  const row = page.getByRole('listitem').filter({ hasText: name });
  await expect(row).toContainText('RM12.50');
  await expect(row).toContainText('Working: RM20–300');

  // Deactivated (soft delete) — off the public page.
  await page.request.delete(`/api/v1/categories/${id}/`);
  await page.goto('/pricing');
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});

test('the Prices page is linked from the navigation and footer', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Prices', exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(
    page.getByRole('heading', { name: /Even broken electronics/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: 'Prices' }),
  ).toHaveAttribute('href', '/pricing');
});
