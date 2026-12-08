import { apiFetch } from '../../../../lib/api';
import type {
  CatalogCategory,
  CatalogIcon,
  CatalogItem,
  PriceUnit,
} from '../types';

// Management endpoints (staff read, admin write). The public GET
// /catalog/ is read by the website pages on the server.

const listCatalogCategories = (): Promise<CatalogCategory[]> =>
  apiFetch('/catalog/categories/');

type CategoryPayload = Partial<{
  name: string;
  description: string;
  icon: CatalogIcon;
  is_active: boolean;
}>;

const createCatalogCategory = (
  payload: CategoryPayload,
): Promise<CatalogCategory> =>
  apiFetch('/catalog/categories/', { method: 'POST', json: payload });

const updateCatalogCategory = (
  id: string,
  payload: CategoryPayload,
): Promise<CatalogCategory> =>
  apiFetch(`/catalog/categories/${id}/`, { method: 'PATCH', json: payload });

const reorderCatalogCategories = (ids: string[]) =>
  apiFetch('/catalog/categories/reorder/', { method: 'POST', json: { ids } });

const listCatalogItems = (): Promise<CatalogItem[]> =>
  apiFetch('/catalog/items/');

const getCatalogItem = (id: string): Promise<CatalogItem> =>
  apiFetch(`/catalog/items/${id}/`);

type ItemPayload = Partial<{
  category: string;
  name: string;
  photo: string | null;
  note: string;
  price_working: string | null;
  price_not_working: string | null;
  price_unit: PriceUnit;
  show_price: boolean;
  is_active: boolean;
}>;

const createCatalogItem = (payload: ItemPayload): Promise<CatalogItem> =>
  apiFetch('/catalog/items/', { method: 'POST', json: payload });

const updateCatalogItem = (
  id: string,
  payload: ItemPayload,
): Promise<CatalogItem> =>
  apiFetch(`/catalog/items/${id}/`, { method: 'PATCH', json: payload });

const reorderCatalogItems = (categoryId: string, ids: string[]) =>
  apiFetch(`/catalog/items/reorder/?category=${categoryId}`, {
    method: 'POST',
    json: { ids },
  });

export {
  createCatalogCategory,
  createCatalogItem,
  getCatalogItem,
  listCatalogCategories,
  listCatalogItems,
  reorderCatalogCategories,
  reorderCatalogItems,
  updateCatalogCategory,
  updateCatalogItem,
};
export type { CategoryPayload, ItemPayload };
