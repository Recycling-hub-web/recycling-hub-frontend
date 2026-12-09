import type { APIRequestContext } from '@playwright/test';
import { expect } from '@playwright/test';

/**
 * The catalog starts empty (admins enter it), so specs add their own
 * category and items through the admin API, then hide them — nothing in
 * the catalog can be deleted. `request` must be logged in as an admin.
 */

type SeedItem = {
  name: string;
  price_working?: string;
  price_not_working?: string;
  price_unit?: 'item' | 'kg';
};

type SeededCatalog = {
  category: { id: string; name: string; slug: string };
  items: { id: string; name: string; slug: string }[];
};

const seedCatalog = async (
  request: APIRequestContext,
  categoryName: string,
  items: SeedItem[],
): Promise<SeededCatalog> => {
  const categoryRes = await request.post('/api/v1/catalog/categories/', {
    data: { name: categoryName, icon: 'laptop' },
  });
  expect(categoryRes.ok()).toBe(true);
  const category = await categoryRes.json();
  // One at a time: the local SQLite database locks on parallel writes.
  const created = await items.reduce<Promise<SeededCatalog['items']>>(
    async (previous, item) => {
      const done = await previous;
      const res = await request.post('/api/v1/catalog/items/', {
        data: { category: category.id, ...item },
      });
      expect(res.ok()).toBe(true);
      return [...done, await res.json()];
    },
    Promise.resolve([]),
  );
  return { category, items: created };
};

/** Hides a seeded category (and so everything in it) from the website. */
const retireCatalog = async (
  request: APIRequestContext,
  seeded: SeededCatalog,
) => {
  await request.patch(`/api/v1/catalog/categories/${seeded.category.id}/`, {
    data: { is_active: false },
  });
};

export { retireCatalog, seedCatalog };
export type { SeededCatalog };
