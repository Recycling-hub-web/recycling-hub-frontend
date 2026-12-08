/** One row of GET /categories/pricing/ (CategoryPriceSerializer). */
type GuidePrice = {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Decimal string, e.g. "12.00". Always set — rows without one aren't listed. */
  scrap_price: string;
  price_unit: 'unit' | 'kg';
  working_price_min: string | null;
  working_price_max: string | null;
};

type GuidePriceList = {
  items: GuidePrice[];
  /** When a listed price last changed (ISO), or null when none are listed. */
  updated_at: string | null;
};

export type { GuidePrice, GuidePriceList };
