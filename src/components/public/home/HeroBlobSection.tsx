import Image from 'next/image';
import { FaWhatsapp } from 'react-icons/fa6';

import { BRAND } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';
import { KeywordMarquee } from './KeywordMarquee';

/** Landing hero: an inset, rounded card — the headline on dark brand
 * green fading into the photo, Book a Pickup beside WhatsApp, and the
 * keyword band running along its bottom edge. */
const HeroBlobSection = () => {
  const {
    home: { hero: content },
    nav,
  } = useDictionary();

  return (
    <section className="px-2 pt-[88px] md:px-3 md:pt-24">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-950">
        <Image
          src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-3.png"
          alt={content.imageAlt}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center md:left-1/3 md:w-2/3"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-950/95 via-brand-950/90 to-brand-950/75 md:bg-gradient-to-r md:from-brand-950 md:from-35% md:via-brand-950/80 md:via-50% md:to-transparent"
        />

        <div className="mx-auto max-w-7xl px-6 pb-16 pt-14 md:px-10 md:py-24">
          <div className="max-w-2xl">
            <h1 className="font-montserrat text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {content.headlinePrefix}{' '}
              <span className="text-brand-300">{content.headlinePill}</span>
              {content.headlineSuffix && <> {content.headlineSuffix}</>}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">
              {content.subheadline}
            </p>
            <div className="mt-9 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
              <ArrowPillLink href="/request-pickup" tone="light">
                {nav.requestPickup}
              </ArrowPillLink>
              <a
                href={BRAND.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-full text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-300 text-brand-950 transition-colors group-hover:bg-brand-200">
                  <FaWhatsapp className="size-5" aria-hidden />
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-medium uppercase tracking-wide text-white/80">
                    {content.callLabel}
                  </span>
                  <span className="block text-base font-semibold">
                    {BRAND.phone}
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>

        <KeywordMarquee />
      </div>
    </section>
  );
};

export { HeroBlobSection };
