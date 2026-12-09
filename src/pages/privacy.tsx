import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { LegalContent } from '../components/public/legal/LegalContent';
import { ReusableHero } from '../components/ui/hero';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const PrivacyPage: NextPageWithLayout = () => {
  const {
    legal: { privacy: content },
    seo,
  } = useDictionary();

  return (
    <>
      <Meta {...seo.privacy} />

      <ReusableHero
        headline={content.hero.headline}
        description={content.hero.description}
      />

      <LegalContent
        lastUpdatedLine={content.lastUpdatedLine}
        sections={content.sections}
      />
    </>
  );
};

PrivacyPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default PrivacyPage;
