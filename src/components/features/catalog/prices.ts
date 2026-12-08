import type { CatalogItem } from './types';

/** "RM12", "RM0.40" — whole ringgit without ".00". */
const ringgit = (value: string) => {
  const amount = Number(value);
  return `RM${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
};

/** "RM50 working · RM10 not working" (per kg where set), or '' when the
 * item has no price. Admin-side wording. */
const formatItemPrices = (
  item: Pick<CatalogItem, 'price_working' | 'price_not_working' | 'price_unit'>,
) => {
  const suffix = item.price_unit === 'kg' ? '/kg' : '';
  return [
    item.price_working && `${ringgit(item.price_working)}${suffix} working`,
    item.price_not_working &&
      `${ringgit(item.price_not_working)}${suffix} not working`,
  ]
    .filter(Boolean)
    .join(' · ');
};

export { formatItemPrices, ringgit };
