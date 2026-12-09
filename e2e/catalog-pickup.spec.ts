import { expect, test } from '@playwright/test';

import { loginAs } from './helpers/auth';
import { retireCatalog, seedCatalog } from './helpers/catalog';
import { requestAction } from './helpers/orderActions';
import { attachPhoto, mockStorageUploads } from './helpers/storage';

/**
 * Order lines name what they are from the "What we collect" catalog (or
 * "Other (describe it)"), and the evaluation window shows the catalog
 * price as a hint — the evaluator still sets the price.
 */

test('an order names a catalog item and evaluation shows its guide price', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  await mockStorageUploads(page);
  // The catalog starts empty: add an item with guide prices for the hint.
  const stamp = Date.now();
  const seeded = await seedCatalog(page.request, `E2E Computers ${stamp}`, [
    {
      name: `E2E Laptops ${stamp}`,
      price_working: '50.00',
      price_not_working: '8.00',
    },
  ]);
  const option = `E2E Laptops ${stamp} (E2E Computers ${stamp})`;

  try {
    const created = await (
      await page.request.post('/api/v1/pickup-requests/', {
        data: {
          full_name: `E2E Catalog ${Date.now()}`,
          phone_number: '+60123456789',
          pickup_address: '1 Jalan Catalog, Kuala Lumpur',
        },
      })
    ).json();

    await page.goto(`/admin/pickup-requests/${created.id}/orders/create`);

    await page.getByRole('button', { name: 'Add another item' }).click();
    const itemSelect = page.locator('[data-field="catalog_item"] select');
    await expect(itemSelect.locator('option', { hasText: option })).toHaveCount(
      1,
    );

    // "Other" needs a description.
    await itemSelect.selectOption({ label: 'Other (describe it)' });
    await expect(
      page.locator('[data-field="other_description"] input'),
    ).toBeVisible();

    // A catalog item fills in the E-waste material.
    await itemSelect.selectOption({ label: option });
    await expect(page.locator('[data-field="other_description"]')).toHaveCount(
      0,
    );
    const material = page.locator('[data-field="category"] select');
    await expect(material.locator('option:checked')).toHaveText('E-waste');
    await page
      .locator('[data-field="quantity_unit"] select')
      .selectOption('unit');
    await page.locator('[data-field="estimated_quantity"] input').fill('2');
    await attachPhoto(page);
    await page
      .getByRole('button', { name: 'Create order', exact: true })
      .click();
    // Anchored: /orders/create is under the request's URL too.
    await expect(page).toHaveURL(
      new RegExp(`/admin/pickup-requests/${created.id}([?]|$)`),
    );
    // "Laptops (E-waste) — 2 units" on the order card.
    await expect(
      page
        .getByText(new RegExp(`E2E Laptops ${stamp}\\s*\\(E-waste\\)`))
        .first(),
    ).toBeVisible();

    // Evaluation: the catalog price is a hint, the evaluator decides.
    await requestAction(page, 'Evaluate');
    const dialog = page.getByRole('dialog');
    await expect(
      dialog.getByText('Catalog guide: up to RM50 working · RM8 not working'),
    ).toBeVisible();
    await expect(dialog.getByLabel('Total price')).toHaveValue('');
  } finally {
    await retireCatalog(page.request, seeded);
  }
});

test('"Other" without a description stays on the form', async ({ page }) => {
  await loginAs(page, 'admin');
  const created = await (
    await page.request.post('/api/v1/pickup-requests/', {
      data: {
        full_name: `E2E Other ${Date.now()}`,
        phone_number: '+60123456789',
        pickup_address: '2 Jalan Catalog, Kuala Lumpur',
      },
    })
  ).json();
  await page.goto(`/admin/pickup-requests/${created.id}/orders/create`);
  await page.getByRole('button', { name: 'Add another item' }).click();
  await page
    .locator('[data-field="catalog_item"] select')
    .selectOption({ label: 'Other (describe it)' });
  await page
    .locator('[data-field="category"] select')
    .selectOption({ label: 'E-waste' });
  await page.getByRole('button', { name: 'Create order', exact: true }).click();
  // The browser's own required message, named in the error summary.
  await expect(page.getByText(/^Describe the item: /)).toBeVisible();
  await expect(page).toHaveURL(/\/orders\/create$/);
});
