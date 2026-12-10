import { expect, test } from '@playwright/test';

/**
 * Public Solutions pages: the landing grid links to every solution, and
 * each solution page shows its numbered checklist, the related service
 * (locale-aware link) and the other solutions — never itself.
 */

test('Solutions landing lists every solution', async ({ page }) => {
  await page.goto('/solutions');
  await expect(page.locator('h1')).toHaveCount(1);
  const main = page.locator('main');
  for (const slug of [
    'corporate-enterprise',
    'individuals-households',
    'government-glc',
    'education',
    'healthcare',
    'ngo',
  ]) {
    // eslint-disable-next-line no-await-in-loop
    await expect(main.locator(`a[href="/solutions/${slug}"]`)).toHaveCount(1);
  }
  await expect(
    main.getByRole('link', { name: 'Compare e-waste collection services' }),
  ).not.toHaveCount(0);
});

test('a solution page: checklist, related service and other solutions', async ({
  page,
}) => {
  await page.goto('/solutions/healthcare');
  await expect(page.locator('h1')).toHaveText(
    'Clinic & hospital IT retirement',
  );
  const main = page.locator('main');
  await expect(
    main.getByRole('listitem').filter({ hasText: '01' }),
  ).toContainText('Confirm internal approval for each retired IT asset');
  await expect(
    main.getByRole('link', { name: 'Certified data destruction' }).first(),
  ).toHaveAttribute('href', '/services#certified-data-destruction');
  await expect(main.locator('a[href="/solutions/healthcare"]')).toHaveCount(0);
  await expect(main.locator('a[href="/solutions/ngo"]')).toHaveCount(1);
});

test('the Malay solution page keeps the /bm prefix', async ({ page }) => {
  await page.goto('/bm/solutions/healthcare');
  await expect(
    page
      .locator('main a[href="/bm/services#certified-data-destruction"]')
      .first(),
  ).toBeVisible();
  await expect(page.locator('main a[href="/bm/solutions/ngo"]')).toHaveCount(1);
});
