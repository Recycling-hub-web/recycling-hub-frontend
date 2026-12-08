import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import type { ReactElement } from 'react';
import { LuCheck, LuShieldCheck } from 'react-icons/lu';

import { serializeJsonLd } from '../components/features/blogs/models/blogStructuredData';
import { Meta } from '../components/layout/Meta';
import { CatalogBrowser } from '../components/public/devices/CatalogBrowser';
import type { PublicCatalogCategory } from '../components/public/devices/types';
import { FaqAccordion } from '../components/public/shared/FaqAccordion';
import { PublicButton } from '../components/ui/buttons/PublicButton';
import { ReusableHero } from '../components/ui/hero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { BRAND } from '../constants/content';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import { serverGet } from '../lib/serverApi';
import type { NextPageWithLayout } from '../types/next';

type DevicesPageProps = { categories: PublicCatalogCategory[] };

const SITE_URL = `https://${BRAND.website}`;

/** The two calls to action, used in the hero and at the end. */
const CallsToAction = ({
  primary,
  secondary,
}: {
  primary: string;
  secondary: string;
}) => (
  <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
    <PublicButton href="/request-pickup">{primary}</PublicButton>
    <PublicButton href="/request-quote" variant="secondary">
      {secondary}
    </PublicButton>
  </div>
);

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
        eyebrow={copy.hero.eyebrow}
        headline={copy.hero.headline}
        description={copy.hero.description}
      >
        <ul className="mt-8 flex flex-col items-center justify-center gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
          {copy.hero.points.map((point) => (
            <li
              key={point}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-800"
            >
              <LuCheck className="size-4" aria-hidden />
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

      <section
        aria-labelledby="audiences-heading"
        className="bg-slate-50 px-5 py-16 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="audiences-heading"
            className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
          >
            {copy.audiences.heading}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {(
              [
                [copy.audiences.homes, '/request-pickup', copy.hero.primary],
                [
                  copy.audiences.businesses,
                  '/request-quote',
                  copy.hero.secondary,
                ],
              ] as const
            ).map(([audience, href, cta]) => (
              <div
                key={audience.title}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6"
              >
                <h3 className="text-lg font-semibold text-neutral-950">
                  {audience.title}
                </h3>
                <ul className="mt-4 space-y-2 text-slate-700">
                  {audience.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <LuCheck
                        className="mt-1 size-4 shrink-0 text-brand-600"
                        aria-hidden
                      />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <PublicButton href={href} variant="secondary">
                    {cta}
                  </PublicButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="data-safe-heading"
        className="bg-white px-5 py-16 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="data-safe-heading"
            className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
          >
            {copy.dataSafe.heading}
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {copy.dataSafe.cards.map((card) => (
              <li
                key={card.title}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <LuShieldCheck className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold text-neutral-950">
                  {card.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {card.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="how-it-works-heading"
        className="bg-slate-50 px-5 py-16 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="how-it-works-heading"
            className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
          >
            {copy.howItWorks.heading}
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {copy.howItWorks.steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-semibold text-neutral-950">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqAccordion
        items={copy.faq.items}
        sectionClassName="bg-white py-16 md:py-20"
        heading={
          <h2 className="mb-8 font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl">
            {copy.faq.heading}
          </h2>
        }
      />

      <section className="bg-brand-50 px-5 py-16 text-center md:px-8">
        <SectionHeading
          eyebrow={copy.hero.eyebrow}
          headline={copy.cta.heading}
          subtext={copy.cta.subtext}
        />
        <CallsToAction
          primary={copy.hero.primary}
          secondary={copy.hero.secondary}
        />
      </section>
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
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default DevicesPage;
