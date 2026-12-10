import Image from 'next/image';
import {
  LuBadgeCheck,
  LuMapPin,
  LuShieldCheck,
  LuTruck,
  LuWallet,
} from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

const FEATURE_ICONS = [LuTruck, LuWallet, LuShieldCheck, LuMapPin];

/** Photo with two proof labels beside four reasons to choose us. */
const WhyChooseUs = () => {
  const {
    home: {
      landing: { why },
    },
  } = useDictionary();

  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl lg:aspect-[4/5]">
          <Image
            src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-6.png"
            alt={why.imageAlt}
            fill
            sizes="(min-width: 992px) 50vw, 100vw"
            className="object-cover"
          />
          <ul className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
            {why.overlays.map((label) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-950 shadow-sm"
              >
                <LuBadgeCheck className="size-4 text-brand-700" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
            {why.heading}
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">{why.body}</p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {why.features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i] ?? LuBadgeCheck;
              return (
                <li key={feature.title} className="flex gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-montserrat font-bold text-neutral-950">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {feature.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-10">
            <ArrowPillLink href="/request-quote">{why.cta}</ArrowPillLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export { WhyChooseUs };
