import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from '@playwright/test';

import { apiLoginAs, loginAs } from './helpers/auth';
import { attachPhoto, E2E_PHOTO, mockStorageUploads } from './helpers/storage';

/**
 * Blog post editor (admin + staff) as a step form — basics → content →
 * publishing & SEO → review — and what it produces on the public post
 * page: canonical, Open Graph, JSON-LD (BlogPosting + BreadcrumbList +
 * FAQPage), noindex and the sitemap. Delete is a soft-archive.
 */

const uniqueTitle = (label: string) => `E2E Blog Post ${label} ${Date.now()}`;

const select = (page: Page, field: string, label: string) =>
  page.locator(`[data-field="${field}"] select`).selectOption({ label });

const cont = (page: Page) =>
  page.getByRole('button', { name: 'Continue', exact: true }).click();

const stepHeading = (page: Page, name: string) =>
  expect(page.getByRole('heading', { level: 2, name })).toBeVisible();

const steps = (page: Page) =>
  page.getByRole('navigation', { name: 'Blog post steps' });

const archive = (request: APIRequestContext, id: string) =>
  request.delete(`/api/v1/blogs/${id}/`);

test.describe('Blog editor', () => {
  test('admin writes a BM post through every step and it goes live with structured data', async ({
    page,
  }) => {
    const title = uniqueTitle('Steps');
    await mockStorageUploads(page);
    await loginAs(page, 'admin');
    await page.goto('/admin/blogs/create');

    // Continue checks only this step.
    await stepHeading(page, 'Basics');
    await cont(page);
    await expect(page.locator('[data-field="title"] input')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await stepHeading(page, 'Basics');

    // Slug follows the title until edited by hand.
    await page.locator('[data-field="title"] input').fill(title);
    const expectedSlug = title.toLowerCase().replace(/\s+/g, '-');
    await expect(page.locator('[data-field="slug"] input')).toHaveValue(
      expectedSlug,
    );
    await select(page, 'language', 'Bahasa Malaysia');
    await expect(page.locator('[data-field="category"]')).toHaveCount(0);
    await select(page, 'content_type', 'How-to');
    await cont(page);

    await stepHeading(page, 'Content');
    await cont(page);
    await expect(
      page
        .locator('[data-field="cover_image"]')
        .getByText('Add a cover image.'),
    ).toBeVisible();
    await attachPhoto(page.locator('[data-field="cover_image"]'));
    await expect(
      page.getByRole('button', { name: 'Remove cover image' }),
    ).toBeVisible();
    await page
      .locator('[data-field="cover_image_alt"] input')
      .fill('Komputer riba lama');
    await page
      .locator('[data-field="excerpt"] textarea')
      .fill('Ringkasan pendek.');
    // Rich text: a heading, then a paragraph with bold text.
    await page.locator('[data-field="content"] [role="textbox"]').click();
    await page.getByRole('button', { name: 'Heading', exact: true }).click();
    await page.keyboard.type('Tajuk bahagian');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Isi artikel tentang ');
    await page.getByRole('button', { name: 'Bold', exact: true }).click();
    await page.keyboard.type('pemusnahan data diperakui');
    await page.getByRole('button', { name: 'Add question' }).click();
    await page
      .getByLabel('Question', { exact: true })
      .fill('Adakah ia selamat?');
    await page.getByLabel('Answer', { exact: true }).fill('Ya, diperakui.');
    await cont(page);

    await stepHeading(page, 'Publishing & SEO');
    // No date to pick — it's the moment the post goes live.
    await expect(page.locator('[data-field="published_at"]')).toHaveCount(0);
    await expect(
      page.getByText('Set automatically when published').first(),
    ).toBeVisible();
    await select(page, 'status', 'Published');
    await page.locator('[data-field="meta_title"] input').fill('Tajuk carian');
    await expect(page.getByText('12 / 60')).toBeVisible();
    await cont(page);

    // Review shows each step with an Edit link back to it.
    await stepHeading(page, 'Review');
    await expect(
      page.getByText(`/resources/blog/${expectedSlug}`),
    ).toBeVisible();
    await expect(page.getByText('1 questions')).toBeVisible();
    await page.getByRole('button', { name: 'Edit basics' }).click();
    await stepHeading(page, 'Basics');
    await steps(page)
      .getByRole('button', { name: /Review/ })
      .click();
    await stepHeading(page, 'Review');

    const saved = page.waitForResponse(
      (r) =>
        r.url().endsWith('/api/v1/blogs/') && r.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Create post' }).click();
    const post = await (await saved).json();
    await expect(page).toHaveURL(new RegExp(`/admin/blogs/${post.id}$`));

    try {
      expect(post).toMatchObject({
        slug: expectedSlug,
        language: 'bm',
        content_type: 'how_to',
        status: 'published',
        cover_image_alt: 'Komputer riba lama',
        content:
          '<h2>Tajuk bahagian</h2><p>Isi artikel tentang <strong>pemusnahan data diperakui</strong></p>',
        faqs: [{ question: 'Adakah ia selamat?', answer: 'Ya, diperakui.' }],
        category: null,
      });
      // Stamped by the server when it went live.
      expect(
        Math.abs(Date.now() - new Date(post.published_at).getTime()),
      ).toBeLessThan(5 * 60_000);

      // Public page: canonical at its own-language URL, JSON-LD built
      // from the post, FAQ and the pickup / quote buttons.
      const url = `https://recyclinghub.eco/bm/resources/blog/${expectedSlug}`;
      const html = await (
        await page.request.get(`/bm/resources/blog/${expectedSlug}`)
      ).text();
      expect(html).toContain(`<link rel="canonical" href="${url}"/>`);
      expect(html).toContain('<title>Tajuk carian | Recycling Hub</title>');
      expect(html).toContain(
        '<h2>Tajuk bahagian</h2><p>Isi artikel tentang <strong>pemusnahan data diperakui</strong></p>',
      );
      const ld = JSON.parse(
        /<script id="blog-post-schema"[^>]*>(.*?)<\/script>/s.exec(html)?.[1] ??
          '{}',
      );
      const types = ld['@graph'].map(
        (node: { '@type': string }) => node['@type'],
      );
      expect(types).toEqual([
        'Organization',
        'BlogPosting',
        'BreadcrumbList',
        'FAQPage',
      ]);
      expect(ld['@graph'][1]).toMatchObject({ inLanguage: 'ms-MY', url });
      expect(ld['@graph'][0]).toMatchObject({
        legalName: 'RECYCLING HUB SDN. BHD.',
        telephone: '+60-11-6766-3035',
      });

      await page.context().clearCookies();
      await page.goto(`/bm/resources/blog/${expectedSlug}`);
      await expect(page.getByText('Adakah ia selamat?')).toBeVisible();
      await expect(
        page.locator('article').getByRole('link', { name: 'Minta kutipan' }),
      ).toBeVisible();
      await expect(page.getByText('Kemas kini terakhir')).toBeVisible();

      // Hide from search engines → noindex, no JSON-LD, not in sitemap.
      await apiLoginAs(page.request, 'admin');
      await page.request.patch(`/api/v1/blogs/${post.id}/`, {
        data: { no_index: true },
      });
      const hidden = await (
        await page.request.get(`/bm/resources/blog/${expectedSlug}`)
      ).text();
      expect(hidden).toMatch(/name="robots" content="[^"]*noindex/);
      expect(hidden).not.toContain('id="blog-post-schema"');
      const sitemap = await (await page.request.get('/sitemap.xml')).text();
      expect(sitemap).not.toContain(expectedSlug);
    } finally {
      await archive(page.request, post.id);
    }
  });

  test('edit: Save re-checks every step and lands on the first problem; nothing changed means nothing to save', async ({
    page,
  }) => {
    await loginAs(page, 'admin');
    const created = await page.request.post('/api/v1/blogs/', {
      data: { title: uniqueTitle('Edit'), content: 'Draft body.' },
    });
    const { id } = await created.json();
    try {
      await page.goto(`/admin/blogs/${id}/edit`);
      await steps(page)
        .getByRole('button', { name: /Review/ })
        .click();
      await stepHeading(page, 'Review');
      await expect(
        page.getByRole('button', { name: 'Save changes' }),
      ).toBeDisabled();

      await page.getByRole('button', { name: 'Edit publishing & seo' }).click();
      await page.locator('[data-field="meta_title"] input').fill('Changed');
      await steps(page)
        .getByRole('button', { name: /Review/ })
        .click();
      await page.getByRole('button', { name: 'Save changes' }).click();

      // No cover, alt text or excerpt yet → back to Content.
      await stepHeading(page, 'Content');
      await expect(
        page
          .locator('[data-field="cover_image"]')
          .getByText('Add a cover image.'),
      ).toBeVisible();
      expect(page.url()).toContain(`/admin/blogs/${id}/edit`);
    } finally {
      await archive(page.request, id);
    }
  });

  test('staff can save an edit through the same form', async ({ page }) => {
    await loginAs(page, 'qaStaff');
    const created = await page.request.post('/api/v1/blogs/', {
      data: {
        title: uniqueTitle('Staff'),
        content: 'Body.',
        excerpt: 'Summary.',
        cover_image: E2E_PHOTO,
        cover_image_alt: 'Alt',
      },
    });
    const { id } = await created.json();
    try {
      await page.goto(`/staff/blogs/${id}/edit`);
      await steps(page)
        .getByRole('button', { name: /Publishing/ })
        .click();
      await select(page, 'status', 'Published');
      await steps(page)
        .getByRole('button', { name: /Review/ })
        .click();
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(page).toHaveURL(new RegExp(`/staff/blogs/${id}$`));
      const post = await (
        await page.request.get(`/api/v1/blogs/${id}/`)
      ).json();
      expect(post.status).toBe('published');
      expect(post.published_at).toBeTruthy();
    } finally {
      await archive(page.request, id);
    }
  });

  test('unsafe HTML in a post body never reaches the public page', async ({
    page,
  }) => {
    await apiLoginAs(page.request, 'admin');
    const created = await page.request.post('/api/v1/blogs/', {
      data: {
        title: uniqueTitle('Unsafe'),
        content:
          '<p>Safe text</p><script>window.pwned=1</script><img src=x onerror="window.pwned=1"><p><a href="javascript:window.pwned=1">x</a></p>',
        excerpt: 'Summary.',
        cover_image: E2E_PHOTO,
        cover_image_alt: 'Alt',
        status: 'published',
      },
    });
    const post = await created.json();
    try {
      await page.context().clearCookies();
      await page.goto(`/resources/blog/${post.slug}`);
      await expect(
        page.locator('article').getByText('Safe text'),
      ).toBeVisible();
      const html = await page.locator('article .rich-text').innerHTML();
      expect(html).not.toMatch(/script|onerror|javascript:|<img/);
      expect(await page.evaluate(() => 'pwned' in window)).toBe(false);
    } finally {
      await apiLoginAs(page.request, 'admin');
      await archive(page.request, post.id);
    }
  });
});
