import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { attachPhoto } from './storage';

/**
 * The public Business / Bulk request on /request-pickup is a 4-step
 * form: details → what to collect → anything else → review. The
 * callback form stays mounted (hidden) beside it, so every locator is
 * scoped to the current step to avoid matching its phone field.
 */

const step = (page: Page, id: 'details' | 'collect' | 'note' | 'review') =>
  page.locator(`[data-step="${id}"]`);

const openBusinessForm = async (page: Page) => {
  await page.goto('/request-pickup');
  await page.getByText('Business / Bulk').click();
  await expect(step(page, 'details')).toBeVisible();
};

const continueStep = (page: Page) =>
  page.getByRole('button', { name: 'Continue', exact: true }).click();

type Details = { fullName: string; email?: string; phone?: string };

const fillDetails = async (
  page: Page,
  { fullName, email, phone = '123456789' }: Details,
) => {
  const details = step(page, 'details');
  await details.locator('[data-field="full_name"] input').fill(fullName);
  if (email) await details.locator('[data-field="email"] input').fill(email);
  await details.locator('[data-field="phone_local"] input').fill(phone);
};

const fillCollect = async (page: Page, { photo = true } = {}) => {
  const collect = step(page, 'collect');
  await expect(collect).toBeVisible();
  await collect
    .locator('[data-field="pickup_address"] input')
    .fill('1 Jalan Test, 50000 Kuala Lumpur');
  if (photo) await attachPhoto(collect.locator('[data-field="photos"]'));
};

/** details → collect → note → review, then submit. */
const submitBusinessRequest = async (
  page: Page,
  details: Details & { email: string },
) => {
  await openBusinessForm(page);
  await fillDetails(page, details);
  await continueStep(page);
  await fillCollect(page);
  await continueStep(page);
  await expect(step(page, 'note')).toBeVisible();
  await continueStep(page);
  await expect(step(page, 'review')).toBeVisible();
  await page.getByRole('button', { name: 'Submit Request' }).click();
  await expect(page.getByText(/request received/i)).toBeVisible();
};

export {
  continueStep,
  fillCollect,
  fillDetails,
  openBusinessForm,
  step,
  submitBusinessRequest,
};
