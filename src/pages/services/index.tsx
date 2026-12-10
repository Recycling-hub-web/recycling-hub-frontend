import Image from 'next/image';
import type { ReactElement } from 'react';
import { LuMapPin } from 'react-icons/lu';

import { Meta } from '../../components/layout/Meta';
import { PublicSeoSchema } from '../../components/layout/PublicSeoSchema';
import { FaqSupportSection } from '../../components/public/home/FaqSupportSection';
import { FinalCta } from '../../components/public/home/FinalCta';
import { ServiceSections } from '../../components/public/services/ServiceSections';
import { ArrowPillLink } from '../../components/ui/buttons/ArrowPillLink';
import { ReusableHero } from '../../components/ui/hero';
import { ASSETS, BRAND } from '../../constants/content';
import { useDictionary } from '../../hooks/useDictionary';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const ITU_SOURCE = 'https://ewastemonitor.info/';

/** "01", "02"… for numbered cards. */
const number = (index: number) => String(index + 1).padStart(2, '0');

const sectionHeading =
  'font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl';

/** A brand-green number circle for numbered cards. */
const NumberBadge = ({ index }: { index: number }) => (
  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-600 font-montserrat text-sm font-bold text-white">
    {number(index)}
  </span>
);

/** One page for every service: hero → steps → why it matters →
 * services → data protection → reasons → where we collect → FAQ →
 * closing banner → who we are. */
const ServicesPage: NextPageWithLayout = () => {
  const {
    services: { hero, page },
    devicesPage,
    nav,
    seo,
  } = useDictionary();

  return (
    <>
      <Meta {...seo.services} />
      <PublicSeoSchema page="services" />

      <ReusableHero headline={hero.headline} description={hero.description}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ArrowPillLink href="/request-pickup" tone="light">
            {nav.requestPickup}
          </ArrowPillLink>
          <ArrowPillLink href="#services">{page.seeServices}</ArrowPillLink>
        </div>
      </ReusableHero>

      {/* How it works — three numbered steps under the hero. */}
      <section
        aria-labelledby="how-it-works-heading"
        className="bg-white px-5 pb-8 md:px-8"
      >
        <h2 id="how-it-works-heading" className="sr-only">
          {devicesPage.howItWorks.heading}
        </h2>
        <ol className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
          {page.steps.map((step, index) => (
            <li
              key={step.title}
              className="flex gap-4 rounded-3xl bg-brand-50 p-6"
            >
              <NumberBadge index={index} />
              <div>
                <h3 className="font-montserrat font-bold text-neutral-950">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Why it matters — dark panel with the two headline figures */}
      <section
        aria-labelledby="impact-heading"
        className="bg-white px-2 py-8 md:px-3"
      >
        <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-900 px-5 py-16 md:px-10 md:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
            <div>
              <h2
                id="impact-heading"
                className="font-montserrat text-3xl font-bold leading-tight text-white md:text-4xl"
              >
                {page.impact.heading}
              </h2>
              <p className="mt-4 leading-relaxed text-white/75">
                {page.impact.description}
              </p>
              <p className="mt-6 text-xs text-white/60">
                <a
                  href={ITU_SOURCE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-white"
                >
                  {page.impact.source}
                </a>
              </p>
            </div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {page.impact.stats.map((stat) => (
                <div
                  key={stat.value}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6"
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-montserrat text-3xl font-extrabold text-brand-200 md:text-4xl">
                    {stat.value}
                  </dd>
                  <dd className="mt-2 text-sm text-white/75">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <ServiceSections />
      <div className="bg-white px-5 pb-16 md:px-8">
        <div className="mx-auto max-w-6xl">
          <ArrowPillLink href="/devices" tone="dark">
            {page.acceptedLink}
          </ArrowPillLink>
        </div>
      </div>

      {/* Data protection */}
      <section
        aria-labelledby="data-safe-heading"
        className="bg-white px-2 md:px-3"
      >
        <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-50 px-5 py-16 md:px-10 md:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_1.1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-200">
              <Image
                src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-4.png"
                alt={page.dataSafe.imageAlt}
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <h2 id="data-safe-heading" className={sectionHeading}>
                {page.dataSafe.heading}
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600">
                {page.dataSafe.description}
              </p>
              <ol className="mt-6 space-y-3">
                {page.dataSafe.cards.map((card, index) => (
                  <li
                    key={card.title}
                    className="flex gap-4 rounded-3xl bg-white p-5"
                  >
                    <NumberBadge index={index} />
                    <div>
                      <h3 className="font-montserrat font-bold text-neutral-950">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {card.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Common reasons people book */}
      <section
        aria-labelledby="use-cases-heading"
        className="bg-white px-5 py-16 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="use-cases-heading" className={sectionHeading}>
            {page.useCases.heading}
          </h2>
          <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {page.useCases.items.map((item, index) => (
              <li
                key={item.title}
                className="rounded-3xl border border-slate-200 p-6 transition-colors hover:border-brand-600 md:p-7"
              >
                <NumberBadge index={index} />
                <h3 className="mt-5 font-montserrat text-lg font-bold text-neutral-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Where we collect */}
      <section
        aria-labelledby="areas-heading"
        className="bg-white px-5 pb-16 md:px-8 md:pb-24"
      >
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
          <div>
            <h2 id="areas-heading" className={sectionHeading}>
              {page.areas.heading}
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              {page.areas.description}
            </p>
            <div className="mt-8">
              <ArrowPillLink href="/request-quote">
                {page.areas.cta}
              </ArrowPillLink>
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {page.areas.regions.map((region) => (
              <li key={region.title} className="rounded-3xl bg-brand-50 p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-brand-600 text-white">
                  <LuMapPin className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-montserrat text-lg font-bold text-neutral-950">
                  {region.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-brand-700">
                  {region.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {region.places}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSupportSection
        items={page.faq.items}
        heading={page.faq.heading}
        moreHref="/faq"
        moreLabel={page.faq.allLink}
      />

      {/* Who we are */}
      <section className="bg-white px-5 pb-10 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 rounded-3xl border border-slate-200 p-6 sm:flex-row sm:items-center">
          <Image
            src={ASSETS.logo.symbolColor}
            alt=""
            width={40}
            height={40}
            className="shrink-0"
          />
          <p className="text-sm leading-relaxed text-slate-600">
            <span className="font-semibold text-neutral-950">
              {BRAND.companyLine}
            </span>{' '}
            {page.trust}
          </p>
        </div>
      </section>

      <FinalCta heading={page.cta.heading} body={page.cta.subtext} />
    </>
  );
};

ServicesPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="dark">{page}</PublicLayout>
);

export default ServicesPage;
