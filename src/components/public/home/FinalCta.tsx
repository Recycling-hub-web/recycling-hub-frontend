import Image from 'next/image';

import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

type FinalCtaProps = {
  /** Defaults to the home page's closing copy. */
  heading?: string;
  body?: string;
};

/** Closing banner: photo behind dark brand green, with both bookings. */
const FinalCta = ({ heading, body }: FinalCtaProps) => {
  const {
    nav,
    home: { landing },
  } = useDictionary();

  return (
    <section className="px-2 pb-2 md:px-3 md:pb-3">
      <div className="relative isolate mx-auto max-w-[90rem] overflow-hidden rounded-[2rem] bg-brand-900 px-5 py-20 md:px-10 md:py-28">
        <Image
          src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-3.png"
          alt={landing.finalCta.imageAlt}
          fill
          sizes="100vw"
          className="-z-20 object-cover opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-900 via-brand-900/85 to-brand-900/40" />
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-2xl font-montserrat text-3xl font-bold leading-tight text-white md:text-5xl">
            {heading ?? landing.finalCta.heading}
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/80">
            {body ?? landing.finalCta.body}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ArrowPillLink href="/request-pickup" tone="light">
              {nav.requestPickup}
            </ArrowPillLink>
            <ArrowPillLink href="/request-quote">
              {landing.quoteBand.link}
            </ArrowPillLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export { FinalCta };
