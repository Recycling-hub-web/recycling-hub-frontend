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
import { SERVICE_GROUPS } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

type ServiceIconKey = (typeof SERVICES)[number]['icon'];

const SERVICE_ICONS: Record<ServiceIconKey, IconType> = {
  truck: LuTruck,
  factory: LuFactory,
  shield: LuShieldCheck,
  leaf: LuLeaf,
  recycle: LuRecycle,
  'file-check': LuFileCheck,
};

/** Every service as a compact card under one heading (ERTH-style):
 * icon, name, a short summary, what's included and the next step. Each
 * card is anchored by its slug, so /services#esg-reporting and the old
 * /services/<slug> links land on it. */
const ServiceSections = () => {
  const { nav, services: copy } = useDictionary();

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-24 bg-white px-5 py-16 md:px-8 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="services-heading"
          className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl"
        >
          {copy.page.servicesHeading}
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
          {copy.page.servicesIntro}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {SERVICE_GROUPS.flatMap(({ items }) => items).map(
            ({ slug, icon }) => {
              const Icon = SERVICE_ICONS[icon];
              const details = copy.detail[slug];
              return (
                <article
                  key={slug}
                  id={slug}
                  className="flex scroll-mt-28 flex-col rounded-3xl border border-slate-200 bg-white p-6 transition-colors hover:border-brand-600 md:p-7"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Icon size={20} aria-hidden />
                    </span>
                    <h3 className="font-montserrat text-lg font-bold text-neutral-950">
                      {copy.cards[slug].title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {copy.cards[slug].summary}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {details.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                      >
                        <LuCheck
                          className="mt-0.5 size-4 shrink-0 text-brand-600"
                          strokeWidth={3}
                          aria-hidden
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    {slug === 'collection-pickup' ? (
                      <ArrowPillLink href="/request-pickup">
                        {nav.requestPickup}
                      </ArrowPillLink>
                    ) : (
                      <ArrowPillLink
                        href={`/request-quote?service=${slug}`}
                        tone="dark"
                      >
                        {copy.intent.quoteLink}
                      </ArrowPillLink>
                    )}
                  </div>
                </article>
              );
            },
          )}
        </div>
      </div>
    </section>
  );
};

export { SERVICE_ICONS, ServiceSections };
