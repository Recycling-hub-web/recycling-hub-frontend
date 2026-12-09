/** GET /catalog/ (PublicCatalogCategorySerializer). A price key is left
 * out when it's empty or hidden — and price_unit with them. */
type PublicCatalogItem = {
  id: string;
  name: string;
  slug: string;
  photo: { file_key: string; public_url: string | null } | null;
  note: string;
  price_working?: string;
  price_not_working?: string;
  price_unit?: 'item' | 'kg';
};

type PublicCatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  items: PublicCatalogItem[];
};

export type { PublicCatalogCategory, PublicCatalogItem };
