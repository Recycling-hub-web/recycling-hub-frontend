import type { IconType } from 'react-icons';
import {
  LuCheck,
  LuFactory,
  LuFileCheck,
  LuLeaf,
  LuRecycle,
  LuShieldCheck,
  LuTruck,
} from 'react-icons/lu';

import type { SERVICES } from '../../../constants/content';
import { BRAND, SERVICE_GROUPS } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import { PublicButton } from '../../ui/buttons/PublicButton';

type ServiceIconKey = (typeof SERVICES)[number]['icon'];

const SERVICE_ICONS: Record<ServiceIconKey, IconType> = {
  truck: LuTruck,
  factory: LuFactory,
  shield: LuShieldCheck,
  leaf: LuLeaf,
  recycle: LuRecycle,
  'file-check': LuFileCheck,
};

/** Every service on one page: a section per service (anchored by its
 * slug, so /services#esg-reporting and the old /services/<slug> links
 * land on it) with what's included, its trust note and the next step.
 * Grouped as collection first, then business support. */
const ServiceSections = () => {
  const { nav, services: copy } = useDictionary();

  return (
    <div id="services" className="scroll-mt-24 bg-white">
      {SERVICE_GROUPS.map(({ key, items }) => (
        <section
          key={key}
          aria-labelledby={`services-${key}`}
          className="px-5 py-12 md:px-8 md:py-16"
        >
          <div className="mx-auto max-w-5xl">
            <h2
              id={`services-${key}`}
              className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
            >
              {key === 'main'
                ? copy.gridHeading.ourServices.headline
                : copy.supportHeading.headline}
            </h2>

            <div className="mt-8 space-y-6">
              {items.map(({ slug, icon }) => {
                const Icon = SERVICE_ICONS[icon];
                const details = copy.detail[slug];
                return (
                  <article
                    key={slug}
                    id={slug}
                    className="scroll-mt-28 rounded-2xl border border-slate-200 p-5 md:p-8"
                  >
                    <div className="flex flex-col items-start gap-4 sm:flex-row">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        <Icon size={22} aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-montserrat text-xl font-bold text-neutral-950">
                          {copy.cards[slug].title}
                        </h3>
                        <p className="mt-2 leading-relaxed text-slate-600">
                          {details.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-[3fr_2fr]">
                      <ul className="space-y-2.5">
                        {details.included.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                          >
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                              <LuCheck size={12} strokeWidth={3} aria-hidden />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                      <div className="rounded-xl bg-neutral-50 p-5">
                        <p className="font-semibold text-neutral-950">
                          {details.trust.title}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {details.trust.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {slug === 'collection-pickup' ? (
                        <>
                          <PublicButton href="/request-pickup">
                            {nav.requestPickup}
                          </PublicButton>
                          <p className="text-sm text-slate-500">
                            {copy.freeIndividualNote.prefix}
                            <a
                              href={BRAND.whatsapp}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-brand-700 underline underline-offset-2"
                            >
                              {copy.freeIndividualNote.linkText}
                            </a>
                            {copy.freeIndividualNote.suffix}
                          </p>
                        </>
                      ) : (
                        <PublicButton href={`/request-quote?service=${slug}`}>
                          {copy.intent.quoteLink}
                        </PublicButton>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
};

export { SERVICE_ICONS, ServiceSections };
