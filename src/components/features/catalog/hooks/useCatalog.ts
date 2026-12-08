import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '../../../../lib/api';
import {
  listCatalogCategories,
  listCatalogItems,
} from '../services/catalogService';
import type { CatalogCategory, CatalogItem } from '../types';

/** Every category and item (active or not) for the admin catalog page.
 * `setCategories`/`setItems` let the page reorder optimistically. */
const useCatalog = () => {
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [nextCategories, nextItems] = await Promise.all([
        listCatalogCategories(),
        listCatalogItems(),
      ]);
      setCategories(nextCategories);
      setItems(nextItems);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not load the catalog.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return {
    categories,
    items,
    loading,
    error,
    refetch,
    setCategories,
    setItems,
  };
};

export { useCatalog };
