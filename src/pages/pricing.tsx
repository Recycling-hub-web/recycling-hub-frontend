import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ReactElement } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';

import { Meta } from '../components/layout/Meta';
import { PriceList } from '../components/public/pricing/PriceList';
import type {
  GuidePrice,
  GuidePriceList,
} from '../components/public/pricing/types';
import { PublicButton } from '../components/ui/buttons/PublicButton';
import { ReusableHero } from '../components/ui/hero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { BRAND } from '../constants/content';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import { serverGet } from '../lib/serverApi';
import type { NextPageWithLayout } from '../types/next';

type PricingPageProps = {
  items: GuidePrice[];
  updatedAt: string | null;
};

/** Public guide prices. Admins set them on material categories (the
 * Categories page); rendered on the server so prices are in the HTML. */
const PricingPage: NextPageWithLayout<PricingPageProps> = ({
  items,
  updatedAt,
}) => {
  const { pricingPage } = useDictionary();
  const { locale } = useRouter();
  const updatedLabel = updatedAt
    ? pricingPage.list.updated.replace(
        '{date}',
        new Intl.DateTimeFormat(locale === 'bm' ? 'ms-MY' : 'en-MY', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Kuala_Lumpur',
        }).format(new Date(updatedAt)),
      )
    : null;

  return (
    <>
      <Meta
        title={pricingPage.meta.title}
        description={pricingPage.meta.description}
      />
      <ReusableHero
        eyebrow={pricingPage.hero.eyebrow}
        headline={pricingPage.hero.headline}
        headlineAccent={pricingPage.hero.headlineAccent}
        description={pricingPage.hero.description}
      />
      <PriceList items={items} updatedLabel={updatedLabel} />

      <section
        aria-labelledby="how-pricing-works"
        className="bg-slate-50 px-5 py-16 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="how-pricing-works"
            className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
          >
            {pricingPage.notes.heading}
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pricingPage.notes.items.map((note, index) => (
              <li
                key={note.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <h3 className="text-base font-semibold text-neutral-950">
                  {note.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {note.body}
                </p>
                {index === pricingPage.notes.items.length - 1 && (
                  <Link
                    href="/request-quote"
                    className="mt-3 inline-block text-sm font-semibold text-brand-700 underline underline-offset-4"
                  >
                    {pricingPage.notes.quoteLink}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white px-5 py-16 text-center md:px-8">
        <SectionHeading
          eyebrow={pricingPage.hero.eyebrow}
          headline={pricingPage.cta.heading}
          subtext={pricingPage.cta.subtext}
        />
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PublicButton href="/request-pickup">
            {pricingPage.cta.primary}
          </PublicButton>
          <PublicButton href={BRAND.whatsapp} variant="secondary">
            <FaWhatsapp className="mr-2 size-4" aria-hidden />
            {pricingPage.cta.whatsapp}
          </PublicButton>
        </div>
      </section>
    </>
  );
};

export const getServerSideProps: GetServerSideProps<
  PricingPageProps
> = async () => {
  const data = await serverGet<GuidePriceList>('/categories/pricing/');
  return {
    props: { items: data?.items ?? [], updatedAt: data?.updated_at ?? null },
  };
};

PricingPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default PricingPage;
