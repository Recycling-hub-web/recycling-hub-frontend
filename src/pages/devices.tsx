import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import type { ReactElement } from 'react';
import { LuCheck, LuShieldCheck } from 'react-icons/lu';

import { serializeJsonLd } from '../components/features/blogs/models/blogStructuredData';
import { Meta } from '../components/layout/Meta';
import { CatalogBrowser } from '../components/public/devices/CatalogBrowser';
import type { PublicCatalogCategory } from '../components/public/devices/types';
import { FaqSupportSection } from '../components/public/home/FaqSupportSection';
import { FinalCta } from '../components/public/home/FinalCta';
import { ArrowPillLink } from '../components/ui/buttons/ArrowPillLink';
import { ReusableHero } from '../components/ui/hero';
import { NumberBadge } from '../components/ui/NumberBadge';
import { BRAND } from '../constants/content';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import { serverGet } from '../lib/serverApi';
import type { NextPageWithLayout } from '../types/next';

type DevicesPageProps = { categories: PublicCatalogCategory[] };

const SITE_URL = `https://${BRAND.website}`;

/** The two calls to action, used in the hero. */
const CallsToAction = ({
  primary,
  secondary,
}: {
  primary: string;
  secondary: string;
}) => (
  <div className="mt-8 flex flex-wrap gap-3">
    <ArrowPillLink href="/request-pickup" tone="light">
      {primary}
    </ArrowPillLink>
    <ArrowPillLink href="/request-quote">{secondary}</ArrowPillLink>
  </div>
);

const sectionHeading =
  'font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl';

/** "What we collect": the catalog admins manage at /admin/catalog,
 * rendered on the server on each request so a saved item shows at once. */
const DevicesPage: NextPageWithLayout<DevicesPageProps> = ({ categories }) => {
  const { devicesPage: copy } = useDictionary();
  const { locale } = useRouter();
  const pageUrl = `${SITE_URL}${locale === 'bm' ? '/bm' : ''}/devices`;
  const homeUrl = `${SITE_URL}${locale === 'bm' ? '/bm' : '/'}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: copy.breadcrumbHome,
            item: homeUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: copy.breadcrumb,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        inLanguage: locale === 'bm' ? 'ms-MY' : 'en-MY',
        mainEntity: copy.faq.items.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };

  return (
    <>
      <Meta title={copy.meta.title} description={copy.meta.description} />
      <Head>
        <script
          key="devices-schema"
          id="devices-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </Head>

      <ReusableHero
        headline={copy.hero.headline}
        description={copy.hero.description}
      >
        <ul className="mt-6 flex flex-wrap gap-2">
          {copy.hero.points.map((point) => (
            <li
              key={point}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white"
            >
              <LuCheck className="size-4 text-brand-200" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
        <CallsToAction
          primary={copy.hero.primary}
          secondary={copy.hero.secondary}
        />
      </ReusableHero>

      <CatalogBrowser categories={categories} whatsappHref={BRAND.whatsapp} />

      {/* Homes and businesses — green and deep-green cards. */}
      <section
        aria-labelledby="audiences-heading"
        className="bg-white px-5 py-16 md:px-8 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="audiences-heading" className={sectionHeading}>
            {copy.audiences.heading}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {(
              [
                [
                  copy.audiences.homes,
                  '/request-pickup',
                  copy.hero.primary,
                  'bg-brand-600',
                  'light',
                ],
                [
                  copy.audiences.businesses,
                  '/request-quote',
                  copy.hero.secondary,
                  'bg-brand-900',
                  'brand',
                ],
              ] as const
            ).map(([audience, href, cta, bg, tone]) => (
              <div
                key={audience.title}
                className={`flex flex-col rounded-[2rem] p-7 text-white md:p-9 ${bg}`}
              >
                <h3 className="font-montserrat text-2xl font-bold">
                  {audience.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {audience.points.map((point) => (
                    <li key={point} className="flex gap-3 text-white/85">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                        <LuCheck className="size-3.5" aria-hidden />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <ArrowPillLink href={href} tone={tone}>
                    {cta}
                  </ArrowPillLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data safety — tinted panel with icon cards. */}
      <section aria-labelledby="data-safe-heading" className="px-2 md:px-3">
        <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-50 px-5 py-16 md:px-10 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="data-safe-heading" className={sectionHeading}>
              {copy.dataSafe.heading}
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {copy.dataSafe.cards.map((card) => (
                <li key={card.title} className="rounded-3xl bg-white p-7">
                  <span className="flex size-14 items-center justify-center rounded-full bg-brand-600 text-white">
                    <LuShieldCheck className="size-7" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-montserrat text-lg font-bold text-neutral-950">
                    {card.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-slate-600">
                    {card.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works — numbered steps. */}
      <section
        aria-labelledby="how-it-works-heading"
        className="bg-white px-5 py-16 md:px-8 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="how-it-works-heading" className={sectionHeading}>
            {copy.howItWorks.heading}
          </h2>
          <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {copy.howItWorks.steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-3xl border border-slate-200 p-7"
              >
                <NumberBadge index={index} />
                <h3 className="mt-5 font-montserrat text-lg font-bold text-neutral-950">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqSupportSection items={copy.faq.items} heading={copy.faq.heading} />

      <FinalCta heading={copy.cta.heading} body={copy.cta.subtext} />
    </>
  );
};

export const getServerSideProps: GetServerSideProps<
  DevicesPageProps
> = async () => {
  const categories = await serverGet<PublicCatalogCategory[]>('/catalog/');
  return { props: { categories: categories ?? [] } };
};

DevicesPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="dark">{page}</PublicLayout>
);

export default DevicesPage;
