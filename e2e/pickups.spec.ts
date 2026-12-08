import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { loginAs } from './helpers/auth';
import { E_WASTE_CATEGORY_ID } from './helpers/categories';
import {
  openOrderActions,
  orderAction,
  orderActionItem,
} from './helpers/orderActions';
import { attachPhoto, E2E_PHOTO, mockStorageUploads } from './helpers/storage';

/**
 * Orders — covers the admin/staff lifecycle built for this module
 * (components/features/pickups/): schedule -> collect, and the cancel
 * path, both exercised through the actual status-driven action buttons
 * on the Order details page (/admin/pickups/{id}, /staff/pickups/{id}),
 * not by calling the service layer directly.
 *
 * Since the Request/Order restructure, public `POST /pickups/` is
 * gone — every Order now needs a parent PickupRequest first (`POST
 * /pickup-requests/`, public) and is itself created under it (`POST
 * /pickup-requests/{id}/orders/`, admin/staff only). See
 * e2e/pickup-requests.spec.ts for the Request-level flow (the public
 * form, the Pickup Requests list/detail, cancel-cascades-to-orders,
 * fulfilled recompute) — this file stays focused on the Order
 * lifecycle itself, same as before the restructure.
 */

// A real materials-module category id from the seeded dev DB
// (apps.categories — Category.Module.MATERIALS). Orders require a
// valid category FK when items are given.

const uniqueName = (label: string) => `E2E Pickup ${label} ${Date.now()}`;

/** Creates a PickupRequest, then one Order under it with a single
 * item — the new two-step equivalent of the old flat seedPickupRequest.
 * Must be called with an authenticated request context (the Order
 * creation step is admin/staff only). Returns the Order's id (what the
 * rest of this file actually exercises). */
const seedOrder = async (
  request: APIRequestContext,
  fullName: string,
): Promise<{ orderId: string; pickupRequestId: string }> => {
  const requestRes = await request.post('/api/v1/pickup-requests/', {
    data: {
      full_name: fullName,
      email: 'e2e-pickup@example.com',
      phone_number: '+60123456789',
      pickup_address: '1 Jalan Test, 50000 Kuala Lumpur',
      requested_at: new Date(Date.now() + 86_400_000).toISOString(),
    },
  });
  expect(requestRes.ok()).toBe(true);
  const pickupRequestId = (await requestRes.json()).id as string;

  const orderRes = await request.post(
    `/api/v1/pickup-requests/${pickupRequestId}/orders/`,
    {
      data: {
        photos: [E2E_PHOTO],
        items: [
          {
            category: E_WASTE_CATEGORY_ID,
            estimated_quantity: '5.5',
            quantity_unit: 'kg',
          },
        ],
      },
    },
  );
  expect(orderRes.ok()).toBe(true);
  const orderId = (await orderRes.json()).id as string;
  return { orderId, pickupRequestId };
};

// Scheduling/assigning a driver both require evaluation_status=approved
// (see CollectionRequestDecisionService.schedule/assign_driver) —
// OrderDetailsView only even renders "Schedule pickup" once approved.
const approveOrder = async (request: APIRequestContext, orderId: string) => {
  const res = await request.post(`/api/v1/pickups/${orderId}/evaluate/`, {
    data: { decision: 'approved', price: '10.00' },
  });
  expect(res.ok()).toBe(true);
};

/** Picks drivers in turn until one has room on their open route (at
 * most 7 stops; seed data can fill a route) and the order schedules. */
const scheduleWithRoom = async (page: Page, index = 1): Promise<void> => {
  const driverSelect = page.locator('[data-field="driver"] select');
  expect(index).toBeLessThan(await driverSelect.locator('option').count());
  await driverSelect.selectOption({ index });
  const [response] = await Promise.all([
    page.waitForResponse((res) => res.url().includes('/assign-driver')),
    page.getByRole('button', { name: 'Schedule', exact: true }).click(),
  ]);
  if (response.ok()) return;
  // The modal says why — here, that this driver's route is full.
  await expect(page.getByText(/at most \d+ stops/i)).toBeVisible();
  await scheduleWithRoom(page, index + 1);
};

test.describe('Admin orders', () => {
  test('schedules a pending order, then marks it collected', async ({
    page,
  }) => {
    await loginAs(page, 'admin');
    const fullName = uniqueName('Schedule');
    const { orderId } = await seedOrder(page.request, fullName);
    await approveOrder(page.request, orderId);
    // The old order link opens the order on its request's page.
    await page.goto(`/admin/pickups/${orderId}`);
    await expect(page).toHaveURL(/\/admin\/pickup-requests\/[^?]+\?order=/);

    // Approved but not scheduled yet — the order card's stage badge.
    await expect(page.getByText('Approved', { exact: true })).toBeVisible();
    await orderAction(page, 'Schedule pickup');

    // Schedule modal (AssignDriverModal, driver-only): submit is only
    // ever disabled while in flight, not pre-emptively on validity —
    // clicking with nothing filled in stays on the modal and lists the
    // missing field in the error summary (the message itself is the
    // browser's, so only the field name is checked).
    const scheduleSubmit = page.getByRole('button', {
      name: 'Schedule',
      exact: true,
    });
    await expect(scheduleSubmit).toBeEnabled();
    await scheduleSubmit.click();
    await expect(page.getByText(/^Driver: /)).toBeVisible();
    await expect(page.locator('[data-field="driver"] select')).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    // The driver confirms the pickup date later, so only a driver is
    // picked here. A driver's open route holds at most 7 stops and seed
    // data can fill one, so take the first driver with room.
    await scheduleWithRoom(page);
    await expect(page.getByText('Scheduled', { exact: true })).toBeVisible();
    await expect(page.getByText(/pickup scheduled/i)).toBeVisible();

    await mockStorageUploads(page);
    await orderAction(page, 'Mark as collected');
    // Scheduling now always assigns a driver (see AssignDriverModal), so
    // the collect modal always shows payment fields — a staff collector
    // with no driver, and thus no payment fields, no longer exists.
    await page
      .locator('[data-field="payment_method"] select')
      .selectOption('bank_transfer');
    // A receipt is required; local dev has no storage, so the upload is
    // faked (see helpers/storage).
    await attachPhoto(page.locator('[data-field="proof_of_payment"]'));
    await page
      .getByRole('button', { name: 'Mark collected', exact: true })
      .click();
    await expect(page.getByText('Collected', { exact: true })).toBeVisible();
    await expect(page.getByText(/marked as collected/i)).toBeVisible();

    // Terminal state — the order has no actions left at all.
    await expect(
      page.getByRole('button', { name: 'Order actions', exact: true }),
    ).toHaveCount(0);

    // There's no delete action in the UI (orders are cancelled, not
    // deleted — a deliberate scope decision, unlike contact messages).
    // Clean up directly via the API so repeated runs don't pile up.
    await page.request.delete(`/api/v1/pickups/${orderId}/`);
  });

  test('cancels a pending order with a required reason', async ({ page }) => {
    await loginAs(page, 'admin');
    const fullName = uniqueName('Cancel');
    const { orderId } = await seedOrder(page.request, fullName);
    await page.goto(`/admin/pickups/${orderId}`);

    await orderAction(page, 'Cancel order');
    const confirmCancel = page.getByRole('button', {
      name: 'Cancel pickup',
      exact: true,
    });
    // Only ever disabled while in flight — clicking with an empty
    // reason stays on the modal and shows an inline error instead of
    // being blocked pre-emptively.
    await expect(confirmCancel).toBeEnabled();
    await confirmCancel.click();
    await expect(page.getByText(/^Cancellation reason: /)).toBeVisible();

    await page
      .getByPlaceholder(/why is this pickup being cancelled/i)
      .fill('No longer needed.');
    await confirmCancel.click();

    await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();
    await expect(page.getByText(/order cancelled/i)).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Order actions', exact: true }),
    ).toHaveCount(0);

    await page.request.delete(`/api/v1/pickups/${orderId}/`);
  });
});

test.describe('Staff orders', () => {
  test('has the same schedule/collect/cancel access as admin', async ({
    page,
  }) => {
    await loginAs(page, 'qaStaff');
    const fullName = uniqueName('Staff');
    const { orderId } = await seedOrder(page.request, fullName);
    await approveOrder(page.request, orderId);
    await page.goto(`/staff/pickups/${orderId}`);

    await openOrderActions(page);
    await expect(orderActionItem(page, 'Schedule pickup')).toBeVisible();
    await expect(orderActionItem(page, 'Cancel order')).toBeVisible();

    // The driver picker (GET /accounts/drivers/) must work for staff too.
    await orderActionItem(page, 'Schedule pickup').click();
    await expect(page.locator('select option')).not.toHaveCount(1);

    // Staff can delete too — no admin-only restriction on this module,
    // unlike contact messages.
    await page.request.delete(`/api/v1/pickups/${orderId}/`);
  });
});
