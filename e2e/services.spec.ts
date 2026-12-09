import { expect, test } from '@playwright/test';

/**
 * The single /services page: hero → steps → impact → every service as an
 * anchored section → reasons → area → FAQ → CTA. Old per-service URLs
 * redirect to their section.
 */

test('the services page lists every service as a section', async ({ page }) => {
  await page.goto('/services');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('E-waste collection services');
  await expect(
    page.getByRole('link', { name: /See our services/ }),
  ).toHaveAttribute('href', /#services$/);

  await Promise.all(
    [
      'collection-pickup',
      'bulk-industrial-collection',
      'certified-data-destruction',
      'material-recovery',
      'esg-reporting',
      'compliance-documentation',
    ].map((slug) => expect(page.locator(`article#${slug}`)).toHaveCount(1)),
  );

  await expect(page.getByText('62 million tonnes')).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Global E-waste Monitor 2024/ }),
  ).toHaveAttribute('href', 'https://ewastemonitor.info/');
  await expect(
    page.getByRole('heading', {
      name: 'Whatever the reason, leave the e-waste to us',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Is home pickup free?' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', {
      name: /See which electronics and electrical appliances we accept/,
    }),
  ).toHaveAttribute('href', '/devices');
});

test('an old service URL lands on its section', async ({ page }) => {
  await page.goto('/services/certified-data-destruction');
  await expect(page).toHaveURL(/\/services#certified-data-destruction$/);
  await expect(
    page.locator('article#certified-data-destruction'),
  ).toBeInViewport();
});
