import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { PublicSeoSchema } from '../components/layout/PublicSeoSchema';
import {
  categoryId,
  FaqCategoryList,
} from '../components/public/faq/FaqCategoryList';
import { FinalCta } from '../components/public/home/FinalCta';
import { SupportCard } from '../components/public/shared/SupportCard';
import { ArrowPillLink } from '../components/ui/buttons/ArrowPillLink';
import { ReusableHero } from '../components/ui/hero';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const FaqPage: NextPageWithLayout = () => {
  const {
    faqPage,
    seo,
    nav,
    home: { landing },
  } = useDictionary();

  return (
    <>
      <Meta {...seo.faq} />
      <PublicSeoSchema page="faq" />
      <ReusableHero
        headline={faqPage.headline}
        headlineAccent={faqPage.headlineAccent}
        description={faqPage.subtext}
      >
        <div className="flex flex-wrap gap-3">
          <ArrowPillLink href="/request-pickup">
            {nav.requestPickup}
          </ArrowPillLink>
          <ArrowPillLink href="/contact" tone="light">
            {nav.contact}
          </ArrowPillLink>
        </div>
      </ReusableHero>

      <section className="bg-white px-5 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <aside className="flex flex-col gap-6 lg:sticky lg:top-28">
            <nav
              aria-label={faqPage.topicsLabel}
              className="rounded-3xl bg-brand-50 p-6"
            >
              <p className="mb-4 font-montserrat text-lg font-bold text-neutral-950">
                {faqPage.topicsLabel}
              </p>
              <ul className="flex flex-col gap-1">
                {faqPage.categories.map((category, index) => (
                  <li key={category.name}>
                    <a
                      href={`#${categoryId(index)}`}
                      className="flex items-center justify-between gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-brand-700"
                    >
                      <span>{category.name}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-brand-700">
                        {category.items.length}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <SupportCard
              title={landing.faqSupport.title}
              body={landing.faqSupport.body}
              ctaLabel={landing.faqSupport.cta}
              className="hidden lg:block"
            />
          </aside>

          <div>
            <FaqCategoryList categories={faqPage.categories} />
            <SupportCard
              title={landing.faqSupport.title}
              body={landing.faqSupport.body}
              ctaLabel={landing.faqSupport.cta}
              className="mt-12 lg:hidden"
            />
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
};

FaqPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="dark">{page}</PublicLayout>
);
export default FaqPage;
