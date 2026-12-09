import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { PublicSeoSchema } from '../components/layout/PublicSeoSchema';
import { AreasSection } from '../components/public/home/AreasSection';
import { CallbackSection } from '../components/public/home/CallbackSection';
import { FaqSupportSection } from '../components/public/home/FaqSupportSection';
import { FinalCta } from '../components/public/home/FinalCta';
import { HeroBlobSection } from '../components/public/home/HeroBlobSection';
import { LatestBlogSection } from '../components/public/home/LatestBlogSection';
import { MissionVisionSection } from '../components/public/home/MissionVisionSection';
import { ProcessSteps } from '../components/public/home/ProcessSteps';
import { QuoteBand } from '../components/public/home/QuoteBand';
import { ServicesCards } from '../components/public/home/ServicesCards';
import { WhyChooseUs } from '../components/public/home/WhyChooseUs';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const HomePage: NextPageWithLayout = () => {
  const { seo } = useDictionary();
  return (
    <>
      <Meta {...seo.home} />
      <PublicSeoSchema page="home" />
      <HeroBlobSection />
      <CallbackSection />
      <MissionVisionSection />
      <ServicesCards />
      <QuoteBand />
      <WhyChooseUs />
      <ProcessSteps />
      <AreasSection />
      <LatestBlogSection />
      <FaqSupportSection />
      <FinalCta />
    </>
  );
};

HomePage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default HomePage;
