import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { CoreInsightBanner } from '../components/public/about/CoreInsightBanner';
import { FoundationSection } from '../components/public/about/FoundationSection';
import { FoundersSection } from '../components/public/about/FoundersSection';
import { StatisticsSection } from '../components/public/about/StatisticsSection';
import { WhoWeWorkWith } from '../components/public/about/WhoWeWorkWith';
import { AcceptedItemsSection } from '../components/public/shared/AcceptedItemsSection';
import { ReusableHero } from '../components/ui/hero';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const AboutPage: NextPageWithLayout = () => {
  const {
    about: { meta, hero },
  } = useDictionary();
  return (
    <>
      <Meta title={meta.title} description={meta.description} />
      <ReusableHero
        eyebrow={hero.eyebrow}
        headline={hero.headline}
        headlineAccent={hero.headlineAccent}
        description={hero.description}
      />
      <FoundationSection />
      <div className="sticky top-20 z-[15] overflow-hidden rounded-t-3xl">
        <CoreInsightBanner />
      </div>
      <div className="relative z-20">
        <StatisticsSection />
      </div>
      <div className="relative z-30">
        <WhoWeWorkWith />
        <AcceptedItemsSection />
        <FoundersSection />
      </div>
    </>
  );
};

AboutPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default AboutPage;
