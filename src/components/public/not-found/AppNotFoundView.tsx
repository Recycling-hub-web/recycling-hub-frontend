'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ASSETS, BRAND, LOGO_SIZE } from '../../../constants/content';
import { bm } from '../../../locales/bm';
import { en } from '../../../locales/en';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';
import { NotFoundContent } from './NotFoundContent';

/** 404 for unmatched URLs (rendered by the App Router, where the public
 * Navbar/Footer — built on the Pages Router — can't run): a slim branded
 * header, the shared 404 content and a deep-green footer strip. Malay
 * when the URL starts with /bm. */
const AppNotFoundView = () => {
  const pathname = usePathname();
  // The server can't see the /bm prefix for unmatched URLs, so it always
  // renders English; switch after mount to keep hydration consistent.
  const [isBm, setIsBm] = useState(false);
  useEffect(() => {
    const path = pathname || window.location.pathname;
    setIsBm(path === '/bm' || path.startsWith('/bm/'));
  }, [pathname]);
  const dict = isBm ? bm : en;
  const prefix = isBm ? '/bm' : '';

  return (
    <div
      lang={isBm ? 'ms' : 'en'}
      className="flex min-h-screen flex-col bg-white"
    >
      <header className="border-b border-slate-100">
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4 px-5 md:h-[80px] md:px-8">
          <Link href={prefix || '/'} className="flex shrink-0 items-center">
            <Image
              src={ASSETS.logo.combinedColor}
              alt="Recycling Hub"
              width={LOGO_SIZE.horizontal.width}
              height={LOGO_SIZE.horizontal.height}
              className="h-8 w-auto object-contain"
              priority
            />
          </Link>
          <div className="hidden sm:block">
            <ArrowPillLink href={`${prefix}/request-pickup`}>
              {dict.nav.requestPickup}
            </ArrowPillLink>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <NotFoundContent
          heading={dict.notFound.heading}
          body={dict.notFound.body}
          homeLabel={dict.notFound.home}
          pickupLabel={dict.nav.requestPickup}
          contactLabel={dict.nav.contact}
          prefix={prefix}
          className="w-full py-16 md:py-24"
        />
      </main>

      <footer className="px-2 pb-2 md:px-3 md:pb-3">
        <div className="overflow-hidden rounded-[2rem] bg-brand-900 px-5 pt-8 text-white md:px-10">
          <p className="text-center text-xs text-white/60">
            © {new Date().getFullYear()} <span>{BRAND.companyLine}</span> ·{' '}
            {dict.footer.copyrightLine} · {BRAND.website}
          </p>
          <p
            aria-hidden
            className="mt-6 select-none whitespace-nowrap text-center font-montserrat text-[10.5vw] font-extrabold uppercase leading-[0.8] tracking-tight text-white/[0.08] 2xl:text-[9.5rem]"
          >
            Recycling Hub
          </p>
          <div className="h-4 md:h-6" />
        </div>
      </footer>
    </div>
  );
};

export { AppNotFoundView };
