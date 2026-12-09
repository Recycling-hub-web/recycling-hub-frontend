import Image from 'next/image';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { LuArrowDown, LuArrowRight, LuMapPin } from 'react-icons/lu';

import { Meta } from '../../components/layout/Meta';
import { PublicSeoSchema } from '../../components/layout/PublicSeoSchema';
import { ServiceSections } from '../../components/public/services/ServiceSections';
import { FaqAccordion } from '../../components/public/shared/FaqAccordion';
import { PublicButton } from '../../components/ui/buttons/PublicButton';
import { ASSETS, BRAND } from '../../constants/content';
import { useDictionary } from '../../hooks/useDictionary';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const ITU_SOURCE = 'https://ewastemonitor.info/';

/** "01", "02"… for numbered cards. */
const number = (index: number) => String(index + 1).padStart(2, '0');

const sectionHeading =
  'font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl';

/** One page for every service, laid out like erth.app/services: hero →
 * steps → why it matters → services → data protection → reasons → where
 * we collect → FAQ → next step → who we are. */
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

      {/* Hero: copy on the left, photo on the right. */}
      <section className="overflow-hidden bg-brand-50/50 px-5 pb-14 pt-28 md:px-8 md:pb-16 md:pt-36">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="font-montserrat text-4xl font-extrabold leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl">
              {hero.headline}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 md:text-lg">
              {hero.description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <PublicButton href="/request-pickup">
                {nav.requestPickup}
              </PublicButton>
              <PublicButton href="#services" variant="secondary">
                {page.seeServices}
                <LuArrowDown className="ml-2 size-4" aria-hidden />
              </PublicButton>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand-100">
            <Image
              src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-8.png"
              alt={page.heroImageAlt}
              fill
              priority
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* How it works — three numbered steps under the hero. */}
      <section
        aria-labelledby="how-it-works-heading"
        className="bg-white px-5 py-12 md:px-8"
      >
        <h2 id="how-it-works-heading" className="sr-only">
          {devicesPage.howItWorks.heading}
        </h2>
        <ol className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
          {page.steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-slate-200 p-6"
            >
              <span className="font-montserrat text-sm font-bold text-brand-700">
                {number(index)}
              </span>
              <h3 className="mt-2 font-semibold text-neutral-950">
                {step.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Why it matters */}
      <section
        aria-labelledby="impact-heading"
        className="bg-neutral-50 px-5 py-14 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="impact-heading" className={sectionHeading}>
            {page.impact.heading}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
            {page.impact.description}
          </p>
          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {page.impact.stats.map((stat) => (
              <div
                key={stat.value}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-montserrat text-3xl font-extrabold text-brand-700 md:text-4xl">
                  {stat.value}
                </dd>
                <dd className="mt-2 text-sm text-slate-600">{stat.label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-slate-500">
            <a
              href={ITU_SOURCE}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-brand-700"
            >
              {page.impact.source}
            </a>
          </p>
        </div>
      </section>

      <ServiceSections />
      <div className="bg-white px-5 pb-14 md:px-8">
        <p className="mx-auto max-w-6xl">
          <Link
            href="/devices"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-700 underline underline-offset-4"
          >
            {page.acceptedLink}
            <LuArrowRight className="size-4" aria-hidden />
          </Link>
        </p>
      </div>

      {/* Data protection */}
      <section
        aria-labelledby="data-safe-heading"
        className="bg-neutral-50 px-5 py-16 md:px-8"
      >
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
            <p className="mt-3 leading-relaxed text-slate-600">
              {page.dataSafe.description}
            </p>
            <ol className="mt-6 space-y-3">
              {page.dataSafe.cards.map((card, index) => (
                <li
                  key={card.title}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <span className="font-montserrat text-sm font-bold text-brand-700">
                    {number(index)}
                  </span>
                  <div>
                    <h3 className="font-semibold text-neutral-950">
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
      </section>

      {/* Common reasons people book */}
      <section
        aria-labelledby="use-cases-heading"
        className="bg-white px-5 py-16 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="use-cases-heading" className={sectionHeading}>
            {page.useCases.heading}
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {page.useCases.items.map((item, index) => (
              <li
                key={item.title}
                className="rounded-2xl border border-slate-200 p-6"
              >
                <span className="font-montserrat text-sm font-bold text-brand-700">
                  {number(index)}
                </span>
                <h3 className="mt-2 font-semibold text-neutral-950">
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
        className="bg-brand-50 px-5 py-16 md:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="areas-heading" className={sectionHeading}>
            {page.areas.heading}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
            {page.areas.description}
          </p>
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {page.areas.regions.map((region) => (
              <li
                key={region.title}
                className="rounded-2xl border border-brand-100 bg-white p-6"
              >
                <div className="flex items-center gap-2">
                  <LuMapPin className="size-5 text-brand-700" aria-hidden />
                  <h3 className="font-semibold text-neutral-950">
                    {region.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs font-medium text-brand-700">
                  {region.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {region.places}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <PublicButton href="/request-quote" variant="secondary">
              {page.areas.cta}
            </PublicButton>
          </div>
        </div>
      </section>

      <FaqAccordion
        items={page.faq.items}
        sectionClassName="bg-white py-16 md:py-20"
        heading={
          <h2 className={`mb-8 ${sectionHeading}`}>{page.faq.heading}</h2>
        }
        footer={
          <p className="mt-6 text-center">
            <Link
              href="/faq"
              className="text-sm font-semibold text-brand-700 underline underline-offset-4"
            >
              {page.faq.allLink}
            </Link>
          </p>
        }
      />

      {/* Closing call to action */}
      <section className="bg-brand-700 px-5 py-16 text-center md:px-8">
        <h2 className="font-montserrat text-2xl font-bold text-white md:text-3xl">
          {page.cta.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-white/80">
          {page.cta.subtext}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PublicButton href="/request-pickup" variant="secondary">
            {nav.requestPickup}
          </PublicButton>
          <PublicButton href={BRAND.whatsapp} variant="secondary">
            <FaWhatsapp className="mr-2 size-4" aria-hidden />
            {nav.whatsapp}
          </PublicButton>
        </div>
      </section>

      {/* Who we are */}
      <section className="bg-white px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 sm:flex-row sm:items-center">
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
    </>
  );
};

ServicesPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default ServicesPage;
