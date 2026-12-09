import Link from 'next/link';
import { LuHeadset } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';
import { FaqAccordion } from '../shared/FaqAccordion';

type FaqSupportSectionProps = {
  /** Defaults to the home page's FAQ. */
  items?: readonly { question: string; answer: string }[];
  heading?: string;
  moreHref?: string;
  moreLabel?: string;
};

/** FAQ accordion beside a "still have questions?" support card. Home by
 * default; other pages pass their own questions. */
const FaqSupportSection = ({
  items,
  heading,
  moreHref,
  moreLabel,
}: FaqSupportSectionProps) => {
  const {
    home: { faq, landing },
  } = useDictionary();

  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-12">
        <FaqAccordion
          items={items ?? faq.items}
          sectionClassName=""
          containerClassName=""
          heading={
            <h2 className="mb-8 font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
              {heading ?? `${faq.headline} ${faq.headlineAccent}`.trim()}
            </h2>
          }
          footer={
            <Link
              href={moreHref ?? faq.seeMoreHref}
              className="mt-6 inline-block text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              {moreLabel ?? faq.seeMoreLabel} →
            </Link>
          }
        />
        <aside className="rounded-3xl bg-brand-900 p-8 text-white lg:sticky lg:top-28">
          <span className="flex size-14 items-center justify-center rounded-full bg-brand-600 text-white">
            <LuHeadset className="size-7" aria-hidden />
          </span>
          <h3 className="mt-6 font-montserrat text-2xl font-bold">
            {landing.faqSupport.title}
          </h3>
          <p className="mt-3 leading-relaxed text-white/75">
            {landing.faqSupport.body}
          </p>
          <div className="mt-8">
            <ArrowPillLink href="/contact" tone="light">
              {landing.faqSupport.cta}
            </ArrowPillLink>
          </div>
        </aside>
      </div>
    </section>
  );
};

export { FaqSupportSection };
