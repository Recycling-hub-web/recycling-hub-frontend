import { useEffect, useState } from 'react';

import { ApiError } from '../../../../lib/api';
import { getCatalogItem } from '../services/catalogService';
import type { CatalogItem } from '../types';

/** One item for the edit form; skipped when there's no id (new item). */
const useCatalogItem = (id: string | undefined) => {
  const [item, setItem] = useState<CatalogItem | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getCatalogItem(id)
      .then(setItem)
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : 'Could not load this item.',
        ),
      )
      .finally(() => setLoading(false));
  }, [id]);

  return { item, loading, error };
};

export { useCatalogItem };
