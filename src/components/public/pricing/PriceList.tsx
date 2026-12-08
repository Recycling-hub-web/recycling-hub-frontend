import { FaWhatsapp } from 'react-icons/fa6';
import { LuTag } from 'react-icons/lu';

import { BRAND } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import { PublicButton } from '../../ui/buttons/PublicButton';
import { SectionHeading } from '../../ui/SectionHeading';
import type { GuidePrice } from './types';

/** "RM12", "RM0.40" — whole ringgit without the ".00". */
const ringgit = (value: string) => {
  const amount = Number(value);
  return `RM${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
};

const fill = (template: string, price: string) =>
  template.replace('{price}', price);

type PriceListProps = {
  items: GuidePrice[];
  /** Already formatted for the visitor's language, or null. */
  updatedLabel: string | null;
};

/** The guide price table: each item's scrap price, per item or per kg,
 * with the working-device range underneath when there is one. */
const PriceList = ({ items, updatedLabel }: PriceListProps) => {
  const { pricingPage } = useDictionary();
  const { list } = pricingPage;

  const workingRange = (item: GuidePrice) => {
    const suffix = item.price_unit === 'kg' ? '/kg' : '';
    const low = item.working_price_min;
    const high = item.working_price_max;
    if (low && high)
      return `${ringgit(low)}–${ringgit(high).slice(2)}${suffix}`;
    if (low) return fill(list.from, ringgit(low) + suffix);
    if (high) return fill(list.upTo, ringgit(high) + suffix);
    return null;
  };

  return (
    <section
      aria-labelledby="guide-prices-heading"
      className="bg-white px-5 py-16 md:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div id="guide-prices-heading">
          <SectionHeading
            eyebrow={list.eyebrow}
            headline={list.heading}
            subtext={list.subtext}
          />
        </div>

        {items.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <LuTag className="size-6" aria-hidden />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-neutral-950">
              {list.emptyTitle}
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              {list.emptyDescription}
            </p>
            <PublicButton
              href={BRAND.whatsapp}
              variant="secondary"
              className="mt-6"
            >
              <FaWhatsapp className="mr-2 size-4" aria-hidden />
              {pricingPage.cta.whatsapp}
            </PublicButton>
          </div>
        ) : (
          <>
            {/* -mb-px hides the last row's bottom border under the frame. */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200">
              <ul className="-mb-px grid grid-cols-1 md:grid-cols-2">
                {items.map((item) => {
                  const working = workingRange(item);
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 md:odd:border-r"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-neutral-950">
                          {item.name}
                        </p>
                        {working && (
                          <p className="mt-0.5 text-sm text-slate-600">
                            {list.working}: {working}
                          </p>
                        )}
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="sr-only">{list.scrap}: </span>
                        <span className="text-lg font-bold text-brand-700">
                          {ringgit(item.scrap_price)}
                        </span>
                        {item.price_unit === 'kg' && (
                          <span className="text-sm font-semibold text-brand-700">
                            /kg
                          </span>
                        )}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {list.legend}
              {updatedLabel && <> · {updatedLabel}</>}
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export { PriceList };
