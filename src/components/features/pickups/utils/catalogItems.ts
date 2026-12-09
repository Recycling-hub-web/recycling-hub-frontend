import type { PickupRequestItemInput } from '../services/pickupService';
import type { CatalogItemHint, PickupRequestItem } from '../types';

/** Form-only value of the item select for "Other (describe it)". */
const OTHER_CATALOG_ITEM = 'other';

/** One draft item as the API takes it — the catalog item when one was
 * picked, the description when it's "Other". */
const itemToPayload = (
  item: PickupRequestItemInput,
): PickupRequestItemInput => {
  const other = item.catalog_item === OTHER_CATALOG_ITEM;
  return {
    category: item.category,
    estimated_quantity: item.estimated_quantity?.trim() || undefined,
    quantity_unit: item.quantity_unit?.trim() || undefined,
    catalog_item: item.catalog_item && !other ? item.catalog_item : undefined,
    other_description: other
      ? item.other_description?.trim() || undefined
      : undefined,
  };
};

const ringgit = (value: string) => {
  const amount = Number(value);
  return `RM${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
};

/** "Catalog guide: up to RM50 working · RM8 not working", or '' when the
 * catalog item has no prices. A hint only — the evaluator sets the price. */
const catalogGuide = (hint: CatalogItemHint | null | undefined) => {
  if (!hint) return '';
  const unit = hint.price_unit === 'kg' ? '/kg' : '';
  const parts = [
    hint.price_working && `${ringgit(hint.price_working)}${unit} working`,
    hint.price_not_working &&
      `${ringgit(hint.price_not_working)}${unit} not working`,
  ].filter(Boolean);
  return parts.length ? `Catalog guide: up to ${parts.join(' · ')}` : '';
};

/** What the line is: the catalog item, the "Other" description, or the
 * material category. */
const itemName = (
  item: Pick<
    PickupRequestItem,
    'catalog_item' | 'other_description' | 'category'
  >,
) => item.catalog_item?.name || item.other_description || item.category.name;

export { catalogGuide, itemName, itemToPayload, OTHER_CATALOG_ITEM };
