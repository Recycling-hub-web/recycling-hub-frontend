import Link from 'next/link';
import type { ReactElement } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { LuArrowDown, LuArrowRight } from 'react-icons/lu';

import { Meta } from '../../components/layout/Meta';
import { PublicSeoSchema } from '../../components/layout/PublicSeoSchema';
import { ServiceAreaSection } from '../../components/public/home/ServiceAreaSection';
import { ServiceSections } from '../../components/public/services/ServiceSections';
import { ServicesTrustBar } from '../../components/public/services/ServicesTrustBar';
import { FaqAccordion } from '../../components/public/shared/FaqAccordion';
import { PublicButton } from '../../components/ui/buttons/PublicButton';
import { ReusableHero } from '../../components/ui/hero';
import { BRAND } from '../../constants/content';
import { useDictionary } from '../../hooks/useDictionary';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const ITU_SOURCE = 'https://ewastemonitor.info/';

/** One page for every service: hero → how it works → why it matters →
 * the services → common reasons → where we collect → FAQ → next step. */
const ServicesPage: NextPageWithLayout = () => {
  const {
    services: { hero, crossLink, page },
    devicesPage,
    nav,
    seo,
  } = useDictionary();

  return (
    <>
      <Meta {...seo.services} />
      <PublicSeoSchema page="services" />
      <ReusableHero
        headline={hero.headline}
        headlineAccent={hero.headlineAccent}
        description={hero.description}
      >
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PublicButton href="/request-pickup">
            {nav.requestPickup}
          </PublicButton>
          <PublicButton href="#services" variant="secondary">
            {page.seeServices}
            <LuArrowDown className="ml-2 size-4" aria-hidden />
          </PublicButton>
        </div>
      </ReusableHero>
      <ServicesTrustBar />

      {/* How it works — three steps, straight under the hero. */}
      <section
        aria-labelledby="how-it-works-heading"
        className="bg-white px-5 py-12 md:px-8"
      >
        <h2 id="how-it-works-heading" className="sr-only">
          {devicesPage.howItWorks.heading}
        </h2>
        <ol className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-3">
          {page.steps.map((step, index) => (
            <li
              key={step.title}
              className="flex gap-4 rounded-2xl border border-slate-200 p-5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-neutral-950">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Why it matters */}
      <section
        aria-labelledby="impact-heading"
        className="bg-neutral-50 px-5 py-14 md:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <h2
            id="impact-heading"
            className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
          >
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
      <div className="bg-white px-5 pb-12 md:px-8">
        <p className="mx-auto max-w-5xl">
          <Link
            href="/devices"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-700 underline underline-offset-4"
          >
            {page.acceptedLink}
            <LuArrowRight className="size-4" aria-hidden />
          </Link>
        </p>
      </div>

      {/* Common reasons people book */}
      <section
        aria-labelledby="use-cases-heading"
        className="bg-neutral-50 px-5 py-14 md:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <h2
            id="use-cases-heading"
            className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl"
          >
            {page.useCases.heading}
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {page.useCases.items.map((item) => (
              <li
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <h3 className="font-semibold text-neutral-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ServiceAreaSection />

      <FaqAccordion
        items={page.faq.items}
        sectionClassName="bg-white py-16 md:py-20"
        heading={
          <h2 className="mb-8 font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl">
            {page.faq.heading}
          </h2>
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

      <section className="bg-brand-50 px-5 py-16 text-center md:px-8">
        <h2 className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl">
          {page.cta.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          {page.cta.subtext}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PublicButton href="/request-pickup">
            {nav.requestPickup}
          </PublicButton>
          <PublicButton href={BRAND.whatsapp} variant="secondary">
            <FaWhatsapp className="mr-2 size-4" aria-hidden />
            {nav.whatsapp}
          </PublicButton>
        </div>
        <Link
          href={crossLink.href}
          className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700"
        >
          {crossLink.cta}
          <LuArrowRight size={15} aria-hidden />
        </Link>
      </section>
    </>
  );
};

ServicesPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default ServicesPage;
