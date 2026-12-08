import { LuImage } from 'react-icons/lu';

import type { CatalogItem } from '../types';

/** The item's photo, or a placeholder when it has none. */
const ItemThumb = ({ item }: { item: Pick<CatalogItem, 'name' | 'photo'> }) =>
  item.photo?.public_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.photo.public_url}
      alt={item.name}
      className="size-12 shrink-0 rounded-lg border border-slate-200 object-cover"
    />
  ) : (
    <span
      className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400"
      aria-hidden
    >
      <LuImage className="size-5" />
    </span>
  );

export { ItemThumb };
