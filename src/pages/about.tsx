import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { CoreInsightBanner } from '../components/public/about/CoreInsightBanner';
import { FoundationSection } from '../components/public/about/FoundationSection';
import { StatisticsSection } from '../components/public/about/StatisticsSection';
import { WhoWeWorkWith } from '../components/public/about/WhoWeWorkWith';
import { FinalCta } from '../components/public/home/FinalCta';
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
        headline={hero.headline}
        headlineAccent={hero.headlineAccent}
        description={hero.description}
      />
      <FoundationSection />
      <CoreInsightBanner />
      <StatisticsSection />
      <WhoWeWorkWith />
      <AcceptedItemsSection />
      <FinalCta />
    </>
  );
};

AboutPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="dark">{page}</PublicLayout>
);

export default AboutPage;
