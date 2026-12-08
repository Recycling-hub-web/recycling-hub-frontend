import type { CategoryListItem, QuantityUnit } from './types';

/** The Website prices section of the create/edit forms — every value a
 * string as typed; '' means "not set". */
type PriceFormState = {
  scrap_price: string;
  price_unit: QuantityUnit;
  working_price_min: string;
  working_price_max: string;
};

type PricePayload = {
  scrap_price: string | null;
  price_unit: QuantityUnit;
  working_price_min: string | null;
  working_price_max: string | null;
};

const PRICE_FIELDS = [
  'scrap_price',
  'working_price_min',
  'working_price_max',
] as const;

const EMPTY_PRICES: PriceFormState = {
  scrap_price: '',
  price_unit: 'unit',
  working_price_min: '',
  working_price_max: '',
};

/** Keeps the price unit one the material is measured in. */
const fitPriceUnit = (
  unit: QuantityUnit,
  allowed: QuantityUnit[],
): QuantityUnit => (allowed.includes(unit) ? unit : allowed[0] ?? unit);

const pricesFromCategory = (category: CategoryListItem): PriceFormState => ({
  scrap_price: category.scrap_price ?? '',
  price_unit: fitPriceUnit(
    category.price_unit ?? 'unit',
    category.allowed_quantity_units ?? ['kg'],
  ),
  working_price_min: category.working_price_min ?? '',
  working_price_max: category.working_price_max ?? '',
});

const pricesPayload = (prices: PriceFormState): PricePayload => ({
  scrap_price: prices.scrap_price.trim() || null,
  price_unit: prices.price_unit,
  working_price_min: prices.working_price_min.trim() || null,
  working_price_max: prices.working_price_max.trim() || null,
});

/** Inline errors for the price fields (empty when all fine). */
const validatePrices = (prices: PriceFormState): Record<string, string> => {
  const errors: Record<string, string> = {};
  PRICE_FIELDS.forEach((field) => {
    const raw = prices[field].trim();
    if (raw && !(Number(raw) >= 0)) errors[field] = 'Enter 0 or more.';
  });
  const low = prices.working_price_min.trim();
  const high = prices.working_price_max.trim();
  if (
    !errors.working_price_min &&
    !errors.working_price_max &&
    low &&
    high &&
    Number(low) > Number(high)
  )
    errors.working_price_min = "Can't be higher than the up-to price.";
  return errors;
};

/** Compares as numbers, so "12" and "12.00" count as the same price. */
const samePrice = (a: string, b: string | null) =>
  a.trim() === '' ? b === null : b !== null && Number(a) === Number(b);

const pricesChanged = (
  prices: PriceFormState,
  category: CategoryListItem,
): boolean =>
  !samePrice(prices.scrap_price, category.scrap_price) ||
  !samePrice(prices.working_price_min, category.working_price_min) ||
  !samePrice(prices.working_price_max, category.working_price_max) ||
  prices.price_unit !== pricesFromCategory(category).price_unit;

/** "RM12.00", "RM1.20/kg" — the shape used on every surface. */
const formatGuidePrice = (price: string, unit: QuantityUnit) =>
  `RM${Number(price).toFixed(2)}${unit === 'kg' ? '/kg' : ''}`;

/** "RM20.00–300.00", "From RM20.00", "Up to RM300.00", or '' if unset. */
const formatWorkingRange = (
  low: string | null,
  high: string | null,
  unit: QuantityUnit,
) => {
  const suffix = unit === 'kg' ? '/kg' : '';
  const money = (v: string) => `RM${Number(v).toFixed(2)}`;
  if (low && high) return `${money(low)}–${Number(high).toFixed(2)}${suffix}`;
  if (low) return `From ${money(low)}${suffix}`;
  if (high) return `Up to ${money(high)}${suffix}`;
  return '';
};

export {
  EMPTY_PRICES,
  fitPriceUnit,
  formatGuidePrice,
  formatWorkingRange,
  pricesChanged,
  pricesFromCategory,
  pricesPayload,
  validatePrices,
};
export type { PriceFormState, PricePayload };
