import { useEffect, useState } from 'react';

import { apiFetch } from '../../../../lib/api';
import { OTHER_CATALOG_ITEM } from '../utils/catalogItems';

type CatalogOption = { value: string; label: string };

type PublicCatalog = {
  name: string;
  items: { id: string; name: string }[];
}[];

/** Options for the order item select: every active "What we collect"
 * item ("Laptops (Computers)"), then "Other (describe it)". Read from
 * the public GET /catalog/, so only active items are offered. */
const usePickupCatalog = (enabled = true) => {
  const [options, setOptions] = useState<CatalogOption[]>([]);
  const [loading, setLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    apiFetch<PublicCatalog>('/catalog/')
      .then((categories) => {
        if (cancelled) return;
        setOptions([
          ...categories.flatMap((category) =>
            category.items.map((item) => ({
              value: item.id,
              label: `${item.name} (${category.name})`,
            })),
          ),
          { value: OTHER_CATALOG_ITEM, label: 'Other (describe it)' },
        ]);
      })
      .catch(() => {
        // Without the catalog the form still works: Other only.
        if (!cancelled)
          setOptions([
            { value: OTHER_CATALOG_ITEM, label: 'Other (describe it)' },
          ]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { options, loading };
};

export { usePickupCatalog };
