import { type KeyboardEvent, useRef, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import {
  LuHardDrive,
  LuImage,
  LuLaptop,
  LuLayoutGrid,
  LuMicrowave,
  LuMonitor,
  LuPlug,
  LuPrinter,
  LuSmartphone,
} from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';
import type { PublicCatalogCategory, PublicCatalogItem } from './types';

const ICONS = {
  smartphone: LuSmartphone,
  laptop: LuLaptop,
  printer: LuPrinter,
  monitor: LuMonitor,
  'hard-drive': LuHardDrive,
  microwave: LuMicrowave,
  plug: LuPlug,
  all: LuLayoutGrid,
} as const;

/** The "All" tab's slug — can't clash with a real category's slug,
 * which slugify never starts with an underscore. */
const ALL_TAB = '_all';

/** "RM12", "RM0.40" — whole ringgit without ".00". */
const ringgit = (value: string) => {
  const amount = Number(value);
  return `RM${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
};

type CatalogBrowserProps = {
  categories: PublicCatalogCategory[];
  whatsappHref: string;
};

/** Category tabs, then the chosen category's item cards: photo, name, and
 * "Up to RM X (working) / RM Y (not working)" or "Get a quote". */
const CatalogBrowser = ({ categories, whatsappHref }: CatalogBrowserProps) => {
  const { devicesPage } = useDictionary();
  const copy = devicesPage.catalog;
  // "All" first (when there's more than one category): every item at once.
  const tabs: PublicCatalogCategory[] =
    categories.length > 1
      ? [
          {
            id: ALL_TAB,
            slug: ALL_TAB,
            name: copy.all,
            description: '',
            icon: 'all',
            items: categories.flatMap((category) => category.items),
          },
          ...categories,
        ]
      : categories;
  const [active, setActive] = useState(tabs[0]?.slug ?? '');
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = tabs.find((c) => c.slug === active) ?? tabs[0];

  const priceLine = (item: PublicCatalogItem) => {
    const unit = item.price_unit === 'kg' ? '/kg' : '';
    const parts = [
      item.price_working &&
        `${ringgit(item.price_working)}${unit} ${copy.working}`,
      item.price_not_working &&
        `${ringgit(item.price_not_working)}${unit} ${copy.notWorking}`,
    ].filter(Boolean);
    return parts.length
      ? copy.upTo.replace('{price}', parts.join(' / '))
      : null;
  };

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onTabKey = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (!next) return;
    setActive(next.slug);
    tabRefs.current[next.slug]?.focus();
  };

  return (
    <section
      id="what-we-collect"
      aria-labelledby="what-we-collect-heading"
      className="bg-white px-5 py-16 md:px-8 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="what-we-collect-heading"
          className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl"
        >
          {copy.heading}
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
          {copy.subtext}
        </p>

        {!current ? (
          <div className="mt-8 rounded-3xl border border-dashed border-brand-200 bg-brand-50 px-6 py-12 text-center">
            <h3 className="text-lg font-semibold text-neutral-950">
              {copy.emptyTitle}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              {copy.emptyDescription}
            </p>
          </div>
        ) : (
          <>
            <div
              role="tablist"
              aria-label={copy.tabsLabel}
              className="-mx-5 mt-8 flex gap-1 overflow-x-auto px-5 pb-2 md:mx-0 md:w-fit md:flex-wrap md:rounded-[1.75rem] md:bg-brand-50 md:p-1.5"
            >
              {tabs.map((category, index) => {
                const Icon =
                  ICONS[category.icon as keyof typeof ICONS] ?? LuPlug;
                const selected = category.slug === current.slug;
                return (
                  <button
                    key={category.id}
                    ref={(el) => {
                      tabRefs.current[category.slug] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${category.slug}`}
                    aria-selected={selected}
                    aria-controls={`panel-${category.slug}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(category.slug)}
                    onKeyDown={(event) => onTabKey(event, index)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                      selected
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-brand-50 text-slate-700 hover:bg-white hover:text-brand-700 md:bg-transparent'
                    }`}
                  >
                    <Icon className="size-4" aria-hidden />
                    {category.name}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id={`panel-${current.slug}`}
              aria-labelledby={`tab-${current.slug}`}
              className="mt-8"
            >
              {current.description && (
                <p className="mb-4 text-sm text-slate-600">
                  {current.description}
                </p>
              )}
              <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {current.items.map((item) => {
                  const price = priceLine(item);
                  return (
                    <li
                      key={item.id}
                      className="group flex flex-col rounded-3xl bg-brand-50 p-2 transition-colors hover:bg-brand-100"
                    >
                      {item.photo?.public_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.photo.public_url}
                          alt={item.name}
                          loading="lazy"
                          className="aspect-[4/3] w-full rounded-2xl bg-white object-cover"
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label={item.name}
                          className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-white text-brand-200"
                        >
                          <LuImage className="size-10" aria-hidden />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col px-2 pb-2 pt-3 sm:px-3 sm:pb-3">
                        <h3 className="font-montserrat font-bold text-neutral-950">
                          {item.name}
                        </h3>
                        {item.note && (
                          <p className="mt-1 text-sm text-slate-600">
                            {item.note}
                          </p>
                        )}
                        <p className="mt-auto pt-3">
                          <span
                            className={`inline-block rounded-2xl px-3 py-1.5 text-xs font-semibold sm:text-sm ${
                              price
                                ? 'bg-brand-600 text-white'
                                : 'bg-white text-slate-700'
                            }`}
                          >
                            {price ?? copy.getQuote}
                          </span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        )}

        <p className="mt-6 text-sm text-slate-600">{copy.finalPrice}</p>
        <div className="mt-6 flex flex-col gap-5 rounded-[2rem] bg-brand-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-600">
              <FaWhatsapp className="size-6" aria-hidden />
            </span>
            <p className="font-montserrat text-xl font-bold">{copy.notSure}</p>
          </div>
          <ArrowPillLink href={whatsappHref} tone="light">
            {copy.whatsapp}
          </ArrowPillLink>
        </div>
      </div>
    </section>
  );
};

export { CatalogBrowser };
