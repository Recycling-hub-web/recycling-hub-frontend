// Mirrors apps.catalog on the backend (CatalogCategorySerializer,
// CatalogItemSerializer). Prices are decimal strings, null when not set.

import type { StoredImage } from '../../form/upload/SingleImageUpload';

type CatalogIcon =
  | 'smartphone'
  | 'laptop'
  | 'printer'
  | 'monitor'
  | 'hard-drive'
  | 'microwave'
  | 'plug';

type PriceUnit = 'item' | 'kg';

type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: CatalogIcon;
  sort_order: number;
  is_active: boolean;
  item_count: number;
};

type CatalogItem = {
  id: string;
  category: string;
  category_name: string;
  name: string;
  slug: string;
  photo: StoredImage;
  note: string;
  price_working: string | null;
  price_not_working: string | null;
  price_unit: PriceUnit;
  show_price: boolean;
  sort_order: number;
  is_active: boolean;
  updated_by_name: string | null;
  updated_at: string;
};

/** Where the catalog pages are mounted. Staff can only view. */
type CatalogBasePath =
  | '/admin/catalog'
  | '/super-admin/catalog'
  | '/staff/catalog';

export type {
  CatalogBasePath,
  CatalogCategory,
  CatalogIcon,
  CatalogItem,
  PriceUnit,
};
