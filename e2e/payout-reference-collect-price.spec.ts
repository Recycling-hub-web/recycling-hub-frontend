import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { loginAs } from './helpers/auth';
import { E_WASTE_CATEGORY_ID } from './helpers/categories';
import { orderAction } from './helpers/orderActions';
import { attachPhoto, E2E_PHOTO, mockStorageUploads } from './helpers/storage';

/**
 * 1. Company payouts are recorded by their transaction reference — the
 *    proof file is optional, and a reference already used on another
 *    payout asks for confirmation before saving.
 * 2. The driver can correct the price of an order's listed materials
 *    when marking it collected (per item for an itemized order), and the
 *    change shows in the order's activity.
 */

const uniqueName = (label: string) => `E2E Payout ${label} ${Date.now()}`;

/** A fresh, active driver — the standing QA driver's route is often
 * full (7-stop limit). */
const freshDriverId = async (request: APIRequestContext) => {
  const created = await request.post('/api/v1/accounts/users/', {
    data: {
      email: `price-edit-${Date.now()}@example.com`,
      full_name: 'Price Edit Driver',
      role: 'driver',
    },
  });
  expect(created.status(), await created.text()).toBe(201);
  const user = await created.json();
  const activated = await request.patch(`/api/v1/accounts/users/${user.id}/`, {
    data: { is_active: true },
  });
  expect(activated.ok(), await activated.text()).toBe(true);
  const drivers = await request.get('/api/v1/accounts/drivers/?page_size=100');
  const driverId = (await drivers.json()).results.find(
    (row: { user: { id: string } }) => row.user.id === user.id,
  ).id as string;
  // Reimbursing needs the driver's payout details on file.
  const payout = await request.patch(
    `/api/v1/accounts/drivers/${driverId}/payout/`,
    {
      data: {
        payout_method: 'duitnow',
        account_holder_name: 'Price Edit Driver',
        duitnow_id_type: 'mobile',
        duitnow_id: '+60123456789',
      },
    },
  );
  expect(payout.ok(), await payout.text()).toBe(true);
  return driverId;
};

/** A two-item order priced per item (RM 20 + RM 30), assigned to the
 * QA driver and still scheduled. */
const seedItemizedScheduledOrder = async (
  request: APIRequestContext,
  fullName: string,
) => {
  const item = (kg: string) => ({
    category: E_WASTE_CATEGORY_ID,
    quantity_unit: 'kg',
    estimated_quantity: kg,
  });
  const createRes = await request.post('/api/v1/pickup-requests/', {
    data: {
      full_name: fullName,
      phone_number: '+60123456789',
      pickup_address: '1 Jalan Test, 50000 Kuala Lumpur',
      orders: [{ items: [item('10'), item('5')], photos: [E2E_PHOTO] }],
    },
  });
  expect(createRes.status(), await createRes.text()).toBe(201);
  const created = await createRes.json();
  const order = (
    await (await request.get(`/api/v1/pickup-requests/${created.id}/`)).json()
  ).orders[0];
  const id = order.id as string;
  const [first, second] = order.items as { id: string }[];
  const evalRes = await request.post(
    `/api/v1/pickup-requests/${created.id}/evaluate/`,
    {
      data: {
        decision: 'approved',
        items: [
          { item_id: first!.id, price: '20.00' },
          { item_id: second!.id, price: '30.00' },
        ],
      },
    },
  );
  expect(evalRes.ok(), await evalRes.text()).toBe(true);
  const assignRes = await request.post(`/api/v1/pickups/${id}/assign-driver/`, {
    data: { driver: await freshDriverId(request) },
  });
  expect(assignRes.ok(), await assignRes.text()).toBe(true);
  return { id, pickupRequestId: created.id as string };
};

test.beforeEach(async ({ page }) => {
  await mockStorageUploads(page);
});

test('driver corrects item prices when collecting; accounting reimburses by reference', async ({
  page,
}) => {
  await loginAs(page, 'admin');
  const fullName = uniqueName('Collect');
  const { id, pickupRequestId } = await seedItemizedScheduledOrder(
    page.request,
    fullName,
  );

  // Mark as collected — the same modal the driver's own list opens.
  // Each listed item has its own editable price.
  await page.goto(`/admin/pickup-requests/${pickupRequestId}`);
  await page.getByRole('button', { name: /^Orders \(/ }).click();
  await orderAction(page, 'Mark as collected');
  const dialog = page.getByRole('dialog');
  const prices = dialog.locator('[data-field^="item-price-"] input');
  await expect(prices).toHaveCount(2);
  await expect(prices.nth(0)).toHaveValue('20.00');
  await expect(prices.nth(1)).toHaveValue('30.00');
  await prices.nth(0).fill('26.50');
  await expect(dialog.getByText(/Agreed: RM\s?20\.00/)).toBeVisible();
  await expect(
    dialog.getByText(/Price changed from the agreed RM\s?50\.00/),
  ).toBeVisible();
  await expect(dialog.getByText(/RM\s?56\.50/).first()).toBeVisible();
  await dialog
    .locator('[data-field="payment_method"] select')
    .selectOption('duitnow');
  await attachPhoto(dialog.locator('[data-field="proof_of_payment"]'));
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: test.info().outputPath('collect-price-edit-mobile.png'),
    animations: 'disabled',
  });
  await dialog.getByRole('button', { name: 'Mark collected' }).click();
  await expect(dialog).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });

  // The new total is what the driver is reimbursed.
  await loginAs(page, 'admin');
  const order = await (await page.request.get(`/api/v1/pickups/${id}/`)).json();
  expect(order.status).toBe('collected');
  expect(order.finance_record.price).toBe('56.50');
  expect(order.finance_record.actual_amount).toBe('56.50');

  // The order's activity shows the change.
  const activity = await page.request.get(`/api/v1/pickups/${id}/activity/`);
  expect(activity.ok()).toBe(true);
  const rows = await activity.json();
  const collected = (rows.results ?? rows).find(
    (row: { action: string }) => row.action === 'collected',
  );
  expect(collected.details).toMatchObject({
    price_before: '50.00',
    price: '56.50',
  });

  // Accounting reimburses with a reference only — no proof file.
  const financeId = order.finance_record.id;
  await page.goto(`/admin/finance/${financeId}`);
  await page.getByRole('button', { name: 'Verify & Reimburse' }).click();
  const reference = `DN-E2E-COLLECT-${Date.now()}`;
  const modal = page.getByRole('dialog');
  await modal.locator('button[form="reimburse-form"]').click();
  await expect(
    modal.getByText('Payment reference: This field is required.'),
  ).toBeVisible();
  await modal
    .locator('[data-field="reimbursement_reference"] input')
    .fill(reference);
  await modal.locator('button[form="reimburse-form"]').click();
  await expect(modal).toBeHidden();
  await expect(page.getByText('Reimbursed', { exact: true })).toBeVisible();
  await expect(page.getByText(reference)).toBeVisible();
});

test('a reused payment reference asks for confirmation before paying', async ({
  page,
}) => {
  await loginAs(page, 'qaDriver');
  // One at a time: the local SQLite database can't take parallel writes.
  const createClaim = async (amount: string) => {
    const res = await page.request.post('/api/v1/claims/', {
      data: {
        category: 'tool',
        date: new Date().toISOString().slice(0, 10),
        amount_claimed: amount,
        receipt: 'images/claims/e2e-receipt.png',
      },
    });
    expect(res.ok(), await res.text()).toBe(true);
    return res.json();
  };
  const claims = [await createClaim('11.00'), await createClaim('12.00')];
  const reference = `DN-E2E-DUP-${Date.now()}`;

  await loginAs(page, 'qaAccounting');
  const first = await page.request.post(
    `/api/v1/claims/${claims[0].id}/approve/`,
    { data: { payment_reference: reference } },
  );
  expect(first.ok(), await first.text()).toBe(true);

  await page.goto(`/accounting/claims/${claims[1].id}`);
  await page.getByRole('button', { name: 'Actions' }).click();
  await page.getByRole('menuitem', { name: 'Approve & mark as paid' }).click();
  const modal = page.getByRole('dialog');
  await expect(
    modal.getByText('Payment proof (optional)').first(),
  ).toBeVisible();
  await modal
    .locator('[data-field="payment_reference"] input')
    .fill(reference.toLowerCase());
  await modal.locator('button[form="approve-reject-form"]').click();
  await expect(
    modal.getByText(/This reference is already recorded on expense claim/),
  ).toBeVisible();
  await expect(
    modal.getByRole('button', { name: 'Confirm & mark as paid' }),
  ).toBeVisible();
  await modal.locator('button[form="approve-reject-form"]').click();
  await expect(modal).toBeHidden();
  await expect(page.getByText('Paid', { exact: true })).toBeVisible();

  const paid = await (
    await page.request.get(`/api/v1/claims/${claims[1].id}/`)
  ).json();
  expect(paid.status).toBe('paid');
  expect(paid.payment_proof).toBeNull();
});
