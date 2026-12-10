import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { LuArrowUpRight } from 'react-icons/lu';

import {
  SOLUTION_DETAILS,
  type SolutionSlug,
} from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import { SolutionBreadcrumbs } from '../../layout/SolutionBreadcrumbs';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';
import { ReusableHero } from '../../ui/hero';
import { NumberBadge } from '../../ui/NumberBadge';
import { FinalCta } from '../home/FinalCta';
import { SolutionsGrid } from './SolutionsGrid';

const ease = [0.22, 1, 0.36, 1] as const;

/** One photo per solution so the pages don't all look the same. */
const PHOTOS: Record<SolutionSlug, number> = {
  'corporate-enterprise': 1,
  'individuals-households': 2,
  'government-glc': 4,
  education: 5,
  healthcare: 6,
  ngo: 7,
};

type SolutionDetailTemplateProps = {
  slug: SolutionSlug;
};

/** A solution page: hero with both actions → photo beside the numbered
 * "what to prepare" checklist → deep-green related-service panel →
 * other solutions → closing banner. */
const SolutionDetailTemplate = ({ slug }: SolutionDetailTemplateProps) => {
  const { solutions: dictSolutions, nav } = useDictionary();
  const structural = SOLUTION_DETAILS[slug];
  const { title } = dictSolutions.cards[slug];
  const details = dictSolutions.detail[slug];
  const serviceHref = `/services#${details.serviceSlug}`;

  return (
    <>
      <SolutionBreadcrumbs slug={slug} />
      <ReusableHero
        headline={title}
        description={details.framing}
        pageLabel={title}
        parent={{ label: nav.solutions, href: '/solutions' }}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ArrowPillLink href={structural.cta.href} tone="light">
            {details.ctaLabel}
          </ArrowPillLink>
          <ArrowPillLink href={serviceHref}>
            {details.serviceLabel}
          </ArrowPillLink>
        </div>
      </ReusableHero>

      {/* What to prepare — photo beside a numbered checklist. */}
      <section className="bg-white px-5 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-brand-50 lg:aspect-[4/5]">
            <Image
              src={`/assets/img/E-Wast-Recycler/E-Wast-Recycler-${PHOTOS[slug]}.png`}
              alt=""
              fill
              sizes="(min-width: 992px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
              {dictSolutions.whyUsHeadingPrefix} {title}
              {dictSolutions.whyUsHeadingSuffix
                ? ` ${dictSolutions.whyUsHeadingSuffix}`
                : ''}
            </h2>
            <ol className="mt-8 flex flex-col gap-3">
              {details.whyUs.map((item, i) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: i * 0.06, ease }}
                  className="flex items-center gap-4 rounded-3xl bg-brand-50 p-4 pr-6"
                >
                  <NumberBadge index={i} />
                  <span className="leading-relaxed text-slate-700">{item}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* The service to discuss. */}
      <section className="px-2 md:px-3">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-6 rounded-[2rem] bg-brand-900 px-6 py-12 text-white md:flex-row md:items-center md:justify-between md:px-16 md:py-14">
          <div>
            <p className="text-sm font-semibold text-brand-200">
              {dictSolutions.relatedServiceHeading}
            </p>
            <Link
              href={serviceHref}
              className="group mt-2 inline-flex items-center gap-3 font-montserrat text-2xl font-bold hover:text-brand-200 md:text-3xl"
            >
              {details.serviceLabel}
              <span
                aria-hidden
                className="flex size-10 items-center justify-center rounded-full bg-brand-600 text-white transition-transform group-hover:rotate-45 motion-reduce:transition-none"
              >
                <LuArrowUpRight className="size-5" />
              </span>
            </Link>
          </div>
          <ArrowPillLink href={structural.cta.href} tone="light">
            {details.ctaLabel}
          </ArrowPillLink>
        </div>
      </section>

      <SolutionsGrid excludeSlug={slug} variant="compact" />

      <FinalCta />
    </>
  );
};

export { SolutionDetailTemplate };
