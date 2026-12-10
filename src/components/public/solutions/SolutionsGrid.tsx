import { motion } from 'framer-motion';
import Link from 'next/link';
import type { IconType } from 'react-icons';
import {
  LuArrowUpRight,
  LuBuilding2,
  LuGraduationCap,
  LuHeart,
  LuHouse,
  LuLandmark,
  LuStethoscope,
} from 'react-icons/lu';

import { SOLUTIONS } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';

const ease = [0.22, 1, 0.36, 1] as const;

type SolutionIconKey = (typeof SOLUTIONS)[number]['icon'];

export const SOLUTION_ICONS: Record<SolutionIconKey, IconType> = {
  building: LuBuilding2,
  house: LuHouse,
  landmark: LuLandmark,
  'graduation-cap': LuGraduationCap,
  stethoscope: LuStethoscope,
  heart: LuHeart,
};

type SolutionCardProps = {
  slug: string;
  icon: SolutionIconKey;
  title: string;
  summary: string;
  learnMoreLabel: string;
  /** Featured cards are solid green / deep green; others are tinted. */
  tone?: 'brand' | 'deep' | 'tint';
  delay?: number;
};

const TONES = {
  brand: {
    card: 'bg-brand-600 text-white hover:bg-brand-700',
    icon: 'bg-white text-brand-600',
    body: 'text-white/80',
    arrow: 'bg-white text-brand-600',
  },
  deep: {
    card: 'bg-brand-900 text-white hover:bg-brand-800',
    icon: 'bg-brand-600 text-white',
    body: 'text-white/75',
    arrow: 'bg-brand-600 text-white',
  },
  tint: {
    card: 'bg-brand-50 text-neutral-950 hover:bg-brand-100',
    icon: 'bg-brand-600 text-white',
    body: 'text-slate-600',
    arrow: 'bg-white text-brand-600',
  },
} as const;

const SolutionCard = ({
  slug,
  icon,
  title,
  summary,
  learnMoreLabel,
  tone = 'tint',
  delay = 0,
}: SolutionCardProps) => {
  const Icon = SOLUTION_ICONS[icon];
  const t = TONES[tone];
  const big = tone !== 'tint';
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease }}
      className="h-full"
    >
      <Link
        href={`/solutions/${slug}`}
        className={`group flex h-full flex-col rounded-[2rem] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
          big ? 'p-8 md:p-10' : 'p-7'
        } ${t.card}`}
      >
        <span
          className={`flex items-center justify-center rounded-full ${
            big ? 'size-16' : 'size-14'
          } ${t.icon}`}
        >
          <Icon className={big ? 'size-7' : 'size-6'} aria-hidden />
        </span>
        <h3
          className={`mt-8 font-montserrat font-bold ${
            big ? 'text-2xl md:text-3xl' : 'text-xl'
          }`}
        >
          {title}
        </h3>
        <p className={`mt-3 flex-1 leading-relaxed ${t.body}`}>{summary}</p>
        <span className="mt-8 inline-flex items-center gap-3 text-sm font-semibold">
          {learnMoreLabel}
          <span
            aria-hidden
            className={`flex size-9 items-center justify-center rounded-full transition-transform group-hover:rotate-45 motion-reduce:transition-none ${t.arrow}`}
          >
            <LuArrowUpRight className="size-4" />
          </span>
        </span>
      </Link>
    </motion.div>
  );
};

type SolutionsGridProps = {
  excludeSlug?: string;
  variant?: 'landing' | 'compact';
};

const headingClass =
  'font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl';

const SolutionsGrid = ({
  excludeSlug,
  variant = 'landing',
}: SolutionsGridProps) => {
  const { solutions: content } = useDictionary();
  const solutions = SOLUTIONS.filter((s) => s.slug !== excludeSlug);
  const heading =
    variant === 'landing'
      ? content.gridHeading.ourSegments
      : content.gridHeading.exploreMore;

  const card = (
    { slug, icon }: (typeof SOLUTIONS)[number],
    i: number,
    tone: SolutionCardProps['tone'],
    delay: number,
  ) => (
    <SolutionCard
      key={slug}
      slug={slug}
      icon={icon}
      title={content.cards[slug].title}
      summary={content.cards[slug].summary}
      learnMoreLabel={content.learnMore}
      tone={tone}
      delay={delay + i * 0.06}
    />
  );

  if (variant === 'compact') {
    return (
      <section className="bg-white px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className={headingClass}>{heading.headline}</h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {solutions.map((s, i) => card(s, i, 'tint', 0))}
          </div>
        </div>
      </section>
    );
  }

  const featured = solutions.filter((s) => s.priority);
  const rest = solutions.filter((s) => !s.priority);

  return (
    <section className="bg-white px-5 pb-16 md:px-8 md:pb-24">
      <div className="mx-auto max-w-6xl">
        <h2 className={headingClass}>{heading.headline}</h2>

        {featured.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {featured.map((s, i) =>
              card(s, i, i % 2 === 0 ? 'brand' : 'deep', 0),
            )}
          </div>
        )}

        {rest.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((s, i) => card(s, i, 'tint', 0.12))}
          </div>
        )}
      </div>
    </section>
  );
};

export { SolutionsGrid };
