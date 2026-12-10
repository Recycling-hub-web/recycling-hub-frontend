import type { ReactElement } from 'react';

import { Meta } from '../../components/layout/Meta';
import { SolutionBreadcrumbs } from '../../components/layout/SolutionBreadcrumbs';
import { FinalCta } from '../../components/public/home/FinalCta';
import { SolutionsGrid } from '../../components/public/solutions/SolutionsGrid';
import { ArrowPillLink } from '../../components/ui/buttons/ArrowPillLink';
import { ReusableHero } from '../../components/ui/hero';
import { useDictionary } from '../../hooks/useDictionary';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const SolutionsPage: NextPageWithLayout = () => {
  const {
    solutions: { hero, crossLink, meta },
    nav,
  } = useDictionary();

  return (
    <>
      <Meta {...meta} />
      <SolutionBreadcrumbs />
      <ReusableHero
        headline={hero.headline}
        headlineAccent={hero.headlineAccent}
        description={hero.description}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ArrowPillLink href="/request-pickup" tone="light">
            {nav.requestPickup}
          </ArrowPillLink>
          <ArrowPillLink href={crossLink.href}>{crossLink.cta}</ArrowPillLink>
        </div>
      </ReusableHero>

      <SolutionsGrid />

      {/* Not sure which fits? Compare the services. */}
      <section className="bg-white px-5 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 rounded-[2rem] bg-brand-50 p-7 sm:flex-row sm:items-center sm:justify-between md:p-10">
          <p className="font-montserrat text-xl font-bold text-neutral-950 md:text-2xl">
            {crossLink.text}
          </p>
          <ArrowPillLink href={crossLink.href}>{crossLink.cta}</ArrowPillLink>
        </div>
      </section>

      <FinalCta />
    </>
  );
};

SolutionsPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="dark">{page}</PublicLayout>
);

export default SolutionsPage;
