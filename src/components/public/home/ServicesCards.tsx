import Image from 'next/image';
import Link from 'next/link';
import { LuArrowUpRight, LuCircleCheck } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';

const SERVICES = [
  {
    slug: 'collection-pickup',
    image: '/assets/img/E-Wast-Recycler/E-Wast-Recycler-7.png',
  },
  {
    slug: 'bulk-industrial-collection',
    image: '/assets/img/E-Wast-Recycler/E-Wast-Recycler-2.png',
  },
  {
    slug: 'certified-data-destruction',
    image: '/assets/img/E-Wast-Recycler/E-Wast-Recycler-4.png',
  },
] as const;

/** The three core services as photo cards, each linking to its block on
 * the Services page. */
const ServicesCards = () => {
  const {
    home: { landing },
    services,
  } = useDictionary();

  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
            {landing.servicesHeading}
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            {landing.servicesIntro}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SERVICES.map(({ slug, image }) => {
            const card = services.cards[slug];
            return (
              <article
                key={slug}
                className="group flex flex-col rounded-3xl border border-slate-200 p-3"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-300 px-3 py-1 text-xs font-semibold text-brand-950">
                    {landing.serviceTags[slug]}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                  <h3 className="font-montserrat text-xl font-bold text-neutral-950">
                    {card.title}
                  </h3>
                  <ul className="mt-4 flex-1 space-y-2">
                    {services.detail[slug].included.slice(0, 3).map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <LuCircleCheck
                          className="mt-0.5 size-4 shrink-0 text-brand-600"
                          aria-hidden
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/services#${slug}`}
                    className="mt-6 inline-flex items-center gap-2 self-start font-semibold text-brand-700 underline-offset-4 hover:underline"
                  >
                    {landing.explore}
                    <span className="sr-only">: {card.title}</span>
                    <span className="flex size-8 items-center justify-center rounded-full bg-brand-950 text-brand-300 transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                      <LuArrowUpRight className="size-4" aria-hidden />
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export { ServicesCards };
