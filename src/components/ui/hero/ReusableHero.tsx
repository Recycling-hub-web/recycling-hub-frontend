import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ReactNode } from 'react';
import { LuChevronRight } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { useReducedMotionPreference } from '../../../hooks/useReducedMotionPreference';

type ReusableHeroProps = {
  headline: string;
  headlineAccent?: string;
  description?: string;
  /** Extra content under the description, e.g. key points and buttons. */
  children?: ReactNode;
};

const ease = [0.22, 1, 0.36, 1] as const;

/** The page's own name for the breadcrumb, from the nav and footer links
 * (e.g. /contact → "Contact"); pages without a link fall back to the
 * headline. */
const usePageLabel = (fallback: string) => {
  const { pathname } = useRouter();
  const { nav, footer } = useDictionary();
  const links = [
    { label: nav.about, href: '/about' },
    { label: nav.services, href: '/services' },
    { label: nav.acceptedDevices, href: '/devices' },
    { label: nav.faq, href: '/faq' },
    { label: nav.contact, href: '/contact' },
    { label: nav.requestPickup, href: '/request-pickup' },
    ...footer.company,
    ...footer.legal,
  ];
  return links.find((link) => link.href === pathname)?.label ?? fallback;
};

/** Inner-page banner: an inset, rounded deep-green card over a faded
 * photo, with a Home / page breadcrumb, the headline (accent in light
 * green) and the intro. */
const ReusableHero = ({
  headline,
  headlineAccent,
  description,
  children,
}: ReusableHeroProps) => {
  const reducedMotion = useReducedMotionPreference();
  const { nav } = useDictionary();
  const pageLabel = usePageLabel(headline);

  return (
    <section className="bg-white px-2 pb-12 pt-[78px] md:px-3 md:pb-16 md:pt-[88px]">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-900 px-5 py-16 md:px-8 md:py-24">
        <Image
          src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-3.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover opacity-25"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-900/80 via-brand-900/90 to-brand-900" />

        <div className="relative mx-auto max-w-4xl text-center">
          <nav aria-label="Breadcrumb">
            <ol className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-white">
                  {nav.home}
                </Link>
              </li>
              <li aria-hidden>
                <LuChevronRight className="size-3.5" />
              </li>
              <li aria-current="page" className="font-semibold text-white">
                {pageLabel}
              </li>
            </ol>
          </nav>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.6, ease }}
            className="mt-6 font-montserrat text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl md:text-6xl lg:text-[3.75rem]"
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
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg"
            >
              {description}
            </motion.p>
          )}
          {children}
        </div>
      </div>
    </section>
  );
};

export { ReusableHero };
export type { ReusableHeroProps };
