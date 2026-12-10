import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ReactNode } from 'react';
import { LuChevronRight, LuHouse } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { useReducedMotionPreference } from '../../../hooks/useReducedMotionPreference';

type ReusableHeroProps = {
  headline: string;
  headlineAccent?: string;
  description?: string;
  /** Extra content under the description, e.g. key points and buttons. */
  children?: ReactNode;
  /** Overrides the page name on the right and in the breadcrumb. */
  pageLabel?: string;
  /** A crumb between Home and this page, e.g. Solutions on a solution. */
  parent?: { label: string; href: string };
};

const ease = [0.22, 1, 0.36, 1] as const;

/** The page's own name for the right-hand title and breadcrumb, from the
 * nav and footer links: an exact match (e.g. /contact → "Contact"), else
 * the section it sits in (/solutions/ngo → "Solutions"), else the
 * headline. */
const usePageLabel = (fallback: string) => {
  const { pathname } = useRouter();
  const { nav, footer, home } = useDictionary();
  const links = [
    { label: nav.about, href: '/about' },
    { label: nav.services, href: '/services' },
    { label: nav.acceptedDevices, href: '/devices' },
    { label: nav.faq, href: '/faq' },
    { label: nav.contact, href: '/contact' },
    { label: nav.requestPickup, href: '/request-pickup' },
    { label: home.landing.quoteBand.link, href: '/request-quote' },
    { label: nav.solutions, href: '/solutions' },
    { label: nav.resources, href: '/resources' },
    { label: nav.blog, href: '/resources/blog' },
    { label: nav.collectionSupportShort, href: '/track-trace' },
    ...footer.legal,
  ];
  const exact = links.find((link) => link.href === pathname);
  const section = links
    .filter((link) => pathname.startsWith(`${link.href}/`))
    .sort((x, y) => y.href.length - x.href.length)[0];
  return (exact ?? section)?.label ?? fallback;
};

/** Inner-page banner: an inset, rounded deep-green card over a photo,
 * with the navbar's white tab notched into its top. Headline (accent in
 * light green) and intro on the left; a divider; then the page name and
 * a Home / page breadcrumb on the right. */
const ReusableHero = ({
  headline,
  headlineAccent,
  description,
  children,
  pageLabel: pageLabelOverride,
  parent,
}: ReusableHeroProps) => {
  const reducedMotion = useReducedMotionPreference();
  const { nav } = useDictionary();
  const derivedLabel = usePageLabel(headline);
  const pageLabel = pageLabelOverride ?? derivedLabel;
  // Long names (e.g. a solution title) step down a size to stay tidy.
  const labelSize =
    pageLabel.length > 22 ? 'text-3xl md:text-5xl' : 'text-4xl md:text-6xl';

  return (
    <section className="bg-white px-2 pb-12 pt-2 md:px-3 md:pb-16 md:pt-3">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-900 px-6 pb-12 pt-[calc(78px+3rem)] md:px-12 md:pb-16 md:pt-[calc(92px+4rem)]">
        <Image
          src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-3.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-900 via-brand-900/85 to-brand-900/60" />

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.6, ease }}
              className="font-montserrat text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-white sm:text-4xl md:text-5xl lg:text-[3.5rem]"
            >
              {headline}
              {headlineAccent && (
                <>
                  {' '}
                  <span className="text-brand-200">{headlineAccent}</span>
                </>
              )}
            </motion.h1>

            {description && (
              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.55,
                  delay: reducedMotion ? 0 : 0.35,
                  ease,
                }}
                className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg"
              >
                {description}
              </motion.p>
            )}
            {children}
          </div>

          <div className="mt-10 flex flex-col items-end gap-3 border-t border-white/15 pt-8 text-right md:mt-14 md:pt-10">
            <p
              aria-hidden
              className={`max-w-3xl font-montserrat font-bold leading-tight text-white ${labelSize}`}
            >
              {pageLabel}
            </p>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center justify-end gap-2 text-sm text-white/80 md:text-base">
                <li>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <LuHouse className="size-4" aria-hidden />
                    {nav.home}
                  </Link>
                </li>
                <li aria-hidden>
                  <LuChevronRight className="size-4" />
                </li>
                {parent && (
                  <>
                    <li>
                      <Link href={parent.href} className="hover:text-white">
                        {parent.label}
                      </Link>
                    </li>
                    <li aria-hidden>
                      <LuChevronRight className="size-4" />
                    </li>
                  </>
                )}
                <li
                  aria-current="page"
                  className="font-semibold text-brand-200"
                >
                  {pageLabel}
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
};

export { ReusableHero };
export type { ReusableHeroProps };
