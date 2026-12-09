import { expect, test } from '@playwright/test';

/**
 * Public website content (EN + BM): the "What can I recycle?" section on
 * About (linking to /devices), the landing page's sections, the pickup form; the FAQ's accepted-items,
 * service-area and minimum answers; the company line in the footer;
 * and animated headings keeping real spaces.
 */

// The "What can I recycle?" section points to the admin-managed catalog.
const CATALOG_LINK = { en: 'Accepted Devices', bm: 'Peranti Diterima' };

const COMPANY_LINE = 'RECYCLING HUB SDN. BHD.';

for (const [locale, prefix] of [
  ['en', ''],
  ['bm', '/bm'],
] as const) {
  test(`${locale} about: links to the accepted devices catalog`, async ({
    page,
  }) => {
    await page.goto(`${prefix}/about`);
    await expect(
      page
        .locator('#what-we-accept')
        .getByRole('link', { name: CATALOG_LINK[locale] }),
    ).toHaveAttribute('href', `${prefix}/devices`);
  });

  test(`${locale}: every page's footer names the company`, async ({ page }) => {
    await page.goto(`${prefix}/contact`);
    await expect(
      page.getByRole('contentinfo').getByText(COMPANY_LINE, { exact: true }),
    ).toBeVisible();
  });
}

test('home: the WhatsApp link and free-pickup facts', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByText('Free home pickup for 3+ items', { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.locator('main').getByRole('link', { name: /WhatsApp us anytime/ }),
  ).toHaveAttribute('href', /^https:\/\/wa\.me\/601167663035/);
});

test('home: landing sections link to the right places', async ({ page }) => {
  await page.goto('/');
  const main = page.locator('main');
  await expect(main.getByRole('heading', { level: 1 })).toContainText(
    'E-waste recycling',
  );
  for (const slug of [
    'collection-pickup',
    'bulk-industrial-collection',
    'certified-data-destruction',
  ]) {
    // eslint-disable-next-line no-await-in-loop
    await expect(main.locator(`a[href="/services#${slug}"]`)).toHaveCount(1);
  }
  await expect(
    main.getByRole('link', { name: /Get a business quote/ }).first(),
  ).toHaveAttribute('href', '/request-quote');
  await expect(main.locator('#how-it-works ol > li')).toHaveCount(3);
  await expect(main.getByText('Cyberjaya', { exact: true })).toBeVisible();
  await expect(
    main.getByRole('link', { name: /Get in touch/ }),
  ).toHaveAttribute('href', '/contact');

  await page.goto('/bm');
  await expect(
    page
      .locator('main')
      .getByRole('link', { name: /Lihat lagi/ })
      .first(),
  ).toHaveAttribute('href', '/bm/services#collection-pickup');
});

test('animated headings keep real spaces between words', async ({ page }) => {
  await page.goto('/about');
  const heading = page
    .locator('#what-we-accept')
    .getByRole('heading', { level: 2 })
    .first();
  await expect(heading).toHaveText('What can I recycle?');
  expect(await heading.textContent()).toBe('What can I recycle?');
});

test('FAQ: accepted items, service area and minimum (EN + BM)', async ({
  page,
}) => {
  await page.goto('/faq');
  const main = page.locator('main');
  await expect(main).toContainText('What do you accept?');
  await expect(main).toContainText(
    'six categories: mobile devices, computers, business & office equipment',
  );
  await expect(main).toContainText('Where is pickup available?');
  await expect(main).toContainText(
    'Home pickup is available across the Klang Valley.',
  );
  await expect(main).toContainText('Is pickup free, and is there a minimum?');
  await expect(main).not.toContainText(/batter|power tool/i);

  await page.goto('/bm/faq');
  await expect(page.locator('main')).toContainText(
    'enam kategori: peranti mudah alih',
  );
});

test('Terms and Privacy name the company and the new date', async ({
  page,
}) => {
  for (const path of ['/terms', '/privacy']) {
    // eslint-disable-next-line no-await-in-loop
    await page.goto(path);
    // eslint-disable-next-line no-await-in-loop
    await expect(
      page.getByText(/Last updated: 7 December 2026/).first(),
    ).toBeVisible();
    // eslint-disable-next-line no-await-in-loop
    await expect(
      page
        .locator('main')
        .getByText(/RECYCLING HUB SDN\. BHD\./)
        .first(),
    ).toBeVisible();
    // The registration number is no longer shown anywhere.
    // eslint-disable-next-line no-await-in-loop
    await expect(page.getByText(/202601029453|1691548-U/)).toHaveCount(0);
  }
});

test('pickup form: ticked categories go to staff in the note, in English', async ({
  page,
}) => {
  let body: Record<string, unknown> | null = null;
  await page.route('https://api.geoapify.com/**', (route) =>
    route.fulfill({ json: { features: [] } }),
  );
  await page.route('**/api/v1/**', (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith('/pickups/photo-upload-url/'))
      return route.fulfill({
        json: {
          uploads: [
            {
              file_key: 'test-photo',
              public_url: null,
              upload_url: 'http://127.0.0.1:3101/content-upload',
              method: 'PUT',
              headers: { 'Content-Type': 'image/png' },
            },
          ],
        },
      });
    if (
      pathname.endsWith('/pickup-requests/') &&
      route.request().method() === 'POST'
    ) {
      body = route.request().postDataJSON();
      return route.fulfill({
        status: 201,
        json: { id: 'content-req-1', status: 'open' },
      });
    }
    return route.fulfill({
      status: 401,
      json: { detail: 'Not authenticated' },
    });
  });
  await page.route('**/content-upload', (route) =>
    route.fulfill({ status: 200, body: '' }),
  );

  // Malay visitor: options and helper in BM, note still in English.
  await page.goto('/bm/request-pickup');
  await page.getByRole('button', { name: /Perniagaan \/ Pukal/ }).click();
  await page.getByRole('textbox', { name: /^Nama penuh/ }).fill('Contoh');
  await page
    .getByRole('textbox', { name: /^E-mel/ })
    .fill('example@example.com');
  await page.getByRole('textbox', { name: /^Telefon/ }).fill('123456789');
  await page.getByRole('button', { name: 'Teruskan', exact: true }).click();

  const group = page.getByRole('group', {
    name: 'Apa yang anda kitar semula?',
  });
  await expect(
    page.getByText('Minimum 3 barang untuk kutipan rumah percuma', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(group.getByRole('checkbox')).toHaveCount(7);
  await group.getByRole('checkbox', { name: 'Perkakas Rumah' }).check();
  await group.getByRole('checkbox', { name: 'Komputer' }).check();
  await group
    .getByRole('checkbox', {
      name: 'Lain-lain (terangkan atau lampirkan gambar)',
    })
    .check();

  await page
    .getByRole('combobox', { name: /^Alamat kutipan/ })
    .fill('Kuala Lumpur');
  await page
    .locator('[data-field="photos"] input[type="file"]')
    .first()
    .setInputFiles({
      name: 'example.png',
      mimeType: 'image/png',
      buffer: Buffer.from('test fixture'),
    });
  await expect(
    page.getByRole('button', { name: /Buang gambar 1|Remove photo 1/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Teruskan', exact: true }).click();
  await page.getByRole('switch', { name: /nota/i }).click();
  await page.locator('[data-field="note"] textarea').fill('Tingkat 3');
  await page.getByRole('button', { name: 'Teruskan', exact: true }).click();
  await expect(
    page.getByText(
      'Komputer, Perkakas Rumah, Lain-lain (terangkan atau lampirkan gambar)',
      { exact: true },
    ),
  ).toBeVisible();
  await page.locator('form:visible button[type="submit"]').click();
  await expect(page.getByText('content-req-1', { exact: true })).toBeVisible();

  expect(body).not.toBeNull();
  expect(body!.note).toBe(
    'Items: Computers, Home Appliances, Other (describe or attach a photo)\n\nTingkat 3',
  );
});
