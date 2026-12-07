import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { loginAs } from './helpers/auth';
import { E_WASTE_CATEGORY_ID } from './helpers/categories';
import { orderAction } from './helpers/orderActions';
import { attachPhoto, mockStorageUploads } from './helpers/storage';

/**
 * Finance Records / driver reimbursement — the real entity is
 * FinanceRecord (apps/finance/models.py), created by evaluate()'s
 * APPROVED branch and updated by collect() when an assigned driver
 * pays the customer out of pocket. Covers the full chain: collect()
 * capturing payment details -> driver's one-click bulk claim ->
 * accounting/admin/staff's Verify & Reimburse (single or bulk), each
 * via ReimburseModal rather than a direct API call, since the modal
 * also collects a required payment reference (one for the
 * whole batch, not per record — see FinanceRecordViewSet.verify_reimburse).
 * The per-row table action is icon-only with a tooltip (standing
 * convention — no text buttons inside tables), and each row links to
 * its own FinanceRecordDetailsView page.
 */

const uniqueName = (label: string) => `E2E Finance ${label} ${Date.now()}`;

// Takes a pickup all the way to a driver-collected, priced FinanceRecord
// via the real API chain (evaluate -> assign-driver -> collect) as an
// authenticated admin request context — not direct ORM creation, so this
// is the real FinanceRecord collect() would produce.
const seedDriverCollectedRecord = async (
  request: APIRequestContext,
  fullName: string,
  price: string,
) => {
  const createRes = await request.post('/api/v1/pickups/', {
    data: {
      full_name: fullName,
      email: 'e2e-finance@example.com',
      phone_number: '+60123456789',
      items: [{ category: E_WASTE_CATEGORY_ID, quantity_unit: 'kg' }],
      pickup_address: '1 Jalan Test, 50000 Kuala Lumpur',
    },
  });
  expect(createRes.ok()).toBe(true);
  const { id } = await createRes.json();

  const evalRes = await request.post(`/api/v1/pickups/${id}/evaluate/`, {
    data: { decision: 'approved', price },
  });
  expect(evalRes.ok()).toBe(true);

  const driversRes = await request.get('/api/v1/accounts/drivers/');
  expect(driversRes.ok()).toBe(true);
  const driver = (await driversRes.json()).results.find(
    (d: { user: { email: string } }) =>
      d.user.email === 'driver@recyclinghub.example',
  );

  const assignRes = await request.post(`/api/v1/pickups/${id}/assign-driver/`, {
    data: { driver: driver.id },
  });
  expect(assignRes.ok()).toBe(true);

  const collectRes = await request.post(`/api/v1/pickups/${id}/collect/`, {
    data: {
      actual_amount: price,
      payment_method: 'duitnow',
      proof_of_payment: 'e2e/proof-placeholder.png',
    },
  });
  expect(collectRes.ok()).toBe(true);

  return id as string;
};

// Uploads go to a faked storage — see helpers/storage.ts.
test.beforeEach(async ({ page }) => {
  await mockStorageUploads(page);
});

/** Verify & Reimburse needs the company transfer's reference (the proof
 * file is optional) — unique per run so it never trips the
 * "reference already used" confirmation. */
const fillReimbursementReference = async (page: Page) => {
  await page
    .locator('[data-field="reimbursement_reference"] input')
    .fill(`DN-E2E-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
};

test('driver payment is queued automatically and accounting reimburses', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const fullName = uniqueName('Claim');
  await seedDriverCollectedRecord(page.request, fullName, '35.00');

  // Recording customer payment automatically queues reimbursement.
  await loginAs(page, 'qaDriver');
  await page.goto('/driver/pickups');
  await expect(page.getByText(/paid to customers/i)).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Claim Reimbursement' }),
  ).toHaveCount(0);

  await page.goto('/driver/finance');
  await expect(
    page.locator('main', { hasText: fullName }).first(),
  ).toContainText('Paid');

  const activityResponse = page.waitForResponse((response) =>
    /\/api\/v1\/finance\/[^/]+\/activity\//.test(response.url()),
  );
  await page.locator('tr', { hasText: fullName }).click();
  expect((await activityResponse).ok()).toBe(true);
  await expect(
    page.getByText('You do not have permission to perform this action.'),
  ).toHaveCount(0);
  await expect(page.getByText('Collected', { exact: true })).toBeVisible();

  // Admin verifies and reimburses — single-row action. Icon-only with
  // a tooltip, not a text button in the table; opens a modal (where
  // the required payment reference is entered) rather than
  // calling the API directly.
  await loginAs(page, 'admin');
  await page.goto('/admin/finance');
  const row = page.locator('tr', { hasText: fullName });
  await expect(row).toContainText('Awaiting review');
  await row
    .getByRole('button', { name: `Verify and reimburse ${fullName}` })
    .click();
  await fillReimbursementReference(page);
  await page.locator('button[form="reimburse-form"]').click();

  await expect(page.locator('tr', { hasText: fullName })).toContainText(
    'Reimbursed',
  );
});

test('bulk Verify & Reimburse pays back several claimed records at once', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const nameA = uniqueName('BulkA');
  const nameB = uniqueName('BulkB');
  await seedDriverCollectedRecord(page.request, nameA, '12.00');
  await seedDriverCollectedRecord(page.request, nameB, '18.00');

  await loginAs(page, 'qaDriver');

  await loginAs(page, 'admin');
  await page.goto('/admin/finance');
  await page.locator('tr', { hasText: nameA }).getByRole('checkbox').check();
  await page.locator('tr', { hasText: nameB }).getByRole('checkbox').check();
  await page
    .getByRole('button', { name: /verify & reimburse selected \(2\)/i })
    .click();
  await fillReimbursementReference(page);
  await page.locator('button[form="reimburse-form"]').click();

  await expect(page.locator('tr', { hasText: nameA })).toContainText(
    'Reimbursed',
  );
  await expect(page.locator('tr', { hasText: nameB })).toContainText(
    'Reimbursed',
  );
});

test('collect modal requires payment method and proof when a driver is assigned', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const fullName = uniqueName('Validation');

  const createRes = await page.request.post('/api/v1/pickups/', {
    data: {
      full_name: fullName,
      email: 'e2e-finance@example.com',
      phone_number: '+60123456789',
      items: [{ category: E_WASTE_CATEGORY_ID, quantity_unit: 'kg' }],
      pickup_address: '1 Jalan Test, 50000 Kuala Lumpur',
    },
  });
  const { id } = await createRes.json();
  await page.request.post(`/api/v1/pickups/${id}/evaluate/`, {
    data: { decision: 'approved', price: '20.00' },
  });
  const driversRes = await page.request.get('/api/v1/accounts/drivers/');
  const driver = (await driversRes.json()).results.find(
    (d: { user: { email: string } }) =>
      d.user.email === 'driver@recyclinghub.example',
  );
  await page.request.post(`/api/v1/pickups/${id}/assign-driver/`, {
    data: { driver: driver.id },
  });

  await page.goto(`/admin/pickups/${id}`);
  await orderAction(page, 'Mark as collected');
  await expect(page.getByText('Payment method')).toBeVisible();
  await expect(page.getByText('Proof of payment')).toBeVisible();

  await page
    .getByRole('button', { name: 'Mark collected', exact: true })
    .click();
  await expect(
    page.getByText(/select how the customer was paid/i),
  ).toBeVisible();

  await expect(
    page.getByText('Upload a photo of the proof of payment.'),
  ).toBeVisible();

  await page
    .locator('[data-field="payment_method"] select')
    .selectOption('bank_transfer');
  await attachPhoto(page.locator('[data-field="proof_of_payment"]'));
  await page
    .getByRole('button', { name: 'Mark collected', exact: true })
    .click();
  await expect(page.getByText('Collected', { exact: true })).toBeVisible();

  await page.request.delete(`/api/v1/pickups/${id}/`);
});

test('staff can reach Finance Records and verify & reimburse a claimed record', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const fullName = uniqueName('StaffAccess');
  await seedDriverCollectedRecord(page.request, fullName, '28.00');

  await loginAs(page, 'qaDriver');

  // Staff shares accounting/admin's full, writable Finance Records
  // table (IsAccountingOrAdminOrStaff on the backend) — not the
  // read-only view a driver gets.
  await loginAs(page, 'qaStaff');
  await page.goto('/staff/finance');
  const row = page.locator('tr', { hasText: fullName });
  await expect(row).toContainText('Awaiting review');
  await row
    .getByRole('button', { name: `Verify and reimburse ${fullName}` })
    .click();
  await fillReimbursementReference(page);
  await page.locator('button[form="reimburse-form"]').click();
  await expect(page.locator('tr', { hasText: fullName })).toContainText(
    'Reimbursed',
  );
});

test('clicking a row opens its details page, which can also Verify & Reimburse', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const fullName = uniqueName('Details');
  const pickupId = await seedDriverCollectedRecord(
    page.request,
    fullName,
    '40.00',
  );

  await loginAs(page, 'qaDriver');
  const financeRes = await page.request.get('/api/v1/finance/?status=claimed');
  const financeRecord = (await financeRes.json()).results.find(
    (r: { collection_request: { id: string } }) =>
      r.collection_request.id === pickupId,
  );

  await loginAs(page, 'admin');
  await page.goto('/admin/finance');
  await page.locator('tr', { hasText: fullName }).click();
  await expect(page).toHaveURL(
    new RegExp(`/admin/finance/${financeRecord.id}`),
  );
  await expect(page.getByRole('heading', { name: fullName })).toBeVisible();
  await expect(
    page.getByText('Awaiting review', { exact: true }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Verify & Reimburse' }).click();
  await fillReimbursementReference(page);
  await page.locator('button[form="reimburse-form"]').click();
  await expect(page.getByText('Reimbursed', { exact: true })).toBeVisible();

  await page.request.delete(`/api/v1/pickups/${pickupId}/`);
});
