import { expect, test } from '@playwright/test';

import { apiLoginAs, loginAs } from './helpers/auth';

/**
 * Public blog (/resources/blog) — the read-only, unauthenticated
 * counterpart to the admin/staff Blog Posts feature
 * (components/features/blogs/). Reuses the same hooks/service the admin
 * panel uses (useBlogPosts/useBlogPost) since GET /blogs/ and
 * GET /blogs/<slug>/ already only ever return published posts for an
 * anonymous request (BlogPostViewSet.get_queryset) — the backend is the
 * real gate, not anything client-side.
 */

const uniqueTitle = (label: string) => `E2E Public Blog ${label} ${Date.now()}`;

test.describe('Public blog', () => {
  test('the Resources page links to the blog', async ({ page }) => {
    await page.goto('/resources');
    const link = page.getByRole('link', { name: /visit the blog/i });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveAttribute('href', '/resources/blog');
  });

  test('Guides and Blog sit under the Resources menu, FAQ is its own link', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/resources/blog/5-tips-for-sorting-your-recyclables');
    const nav = page.locator('nav').first();
    const trigger = nav.getByRole('button', { name: 'Resources' });
    await expect(trigger).toHaveClass(/text-brand-700/);

    await trigger.hover();
    const menu = nav.locator(
      `[id="${await trigger.getAttribute('aria-controls')}"]`,
    );
    await expect(menu.getByRole('link', { name: /^Guides/ })).toHaveAttribute(
      'href',
      '/resources',
    );
    // FAQ is a top-level link now, not inside Resources.
    await expect(menu.getByRole('link', { name: /^FAQ/ })).toHaveCount(0);
    await expect(
      nav.getByRole('link', { name: 'FAQ', exact: true }),
    ).toHaveAttribute('href', '/faq');
    const blogItem = menu.getByRole('link', { name: /^Blog/ });
    await expect(blogItem).toHaveAttribute('aria-current', 'page');
    await blogItem.click();
    await expect(page).toHaveURL('/resources/blog');
  });

  test('the navbar fits at the narrowest desktop width in BM', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/bm/resources/blog');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.locator('nav').first().getByRole('link', { name: 'Tempah Kutipan' }),
    ).toBeInViewport({ ratio: 1 });
  });

  test('the mobile menu lists Blog under Resources', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const menu = page.locator('#public-mobile-menu');
    await menu.getByRole('button', { name: 'Resources' }).click();
    await menu.getByRole('link', { name: 'Blog' }).click();
    await expect(page).toHaveURL('/resources/blog');
  });

  test('a post ends with cards for other posts, never itself', async ({
    page,
  }) => {
    const slug = '5-tips-for-sorting-your-recyclables';
    await page.goto(`/resources/blog/${slug}`);
    const more = page.getByRole('region', { name: 'More articles' });
    const cards = more.getByRole('listitem');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeLessThanOrEqual(3);
    await expect(more.locator(`a[href="/resources/blog/${slug}"]`)).toHaveCount(
      0,
    );
    await expect(
      more.getByRole('link', { name: /view all articles/i }),
    ).toHaveAttribute('href', '/resources/blog');
  });

  test('lists published posts and renders one by its slug', async ({
    page,
  }) => {
    await page.goto('/resources/blog');

    const card = page
      .getByRole('link', { name: /5 tips for sorting your recyclables/i })
      .first();
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute(
      'href',
      '/resources/blog/5-tips-for-sorting-your-recyclables',
    );

    await card.click();
    await expect(page).toHaveURL(
      '/resources/blog/5-tips-for-sorting-your-recyclables',
    );
    await expect(
      page.getByRole('heading', {
        name: '5 Tips for Sorting Your Recyclables',
      }),
    ).toBeVisible();
    await expect(
      page.getByText(/sorting materials correctly before pickup/i),
    ).toBeVisible();
  });

  test('never exposes a draft post — not in the list, not by its slug', async ({
    page,
  }) => {
    const title = uniqueTitle('Draft');

    await loginAs(page, 'admin');
    const created = await page.request.post('/api/v1/blogs/', {
      data: { title, content: 'Draft body, should never be public.' },
    });
    expect(created.ok()).toBe(true);
    const { id, slug } = await created.json();

    // Log out — the public pages must not lean on an authenticated
    // session leaking staff-only visibility. apiFetch always sends
    // credentials, so without this the draft would still be visible to
    // this same browser context simply because it's still logged in.
    await page.context().clearCookies();

    await page.goto('/resources/blog');
    await expect(page.getByText(title)).not.toBeVisible();

    const response = await page.goto(`/resources/blog/${slug}`);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: title })).toHaveCount(0);

    await apiLoginAs(page.request, 'admin');
    await page.request.delete(`/api/v1/blogs/${id}/`);
  });
});
