import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { LegalContent } from '../components/public/legal/LegalContent';
import { ReusableHero } from '../components/ui/hero';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const TermsPage: NextPageWithLayout = () => {
  const {
    legal: { terms: content },
    seo,
  } = useDictionary();

  return (
    <>
      <Meta {...seo.terms} />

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

TermsPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default TermsPage;
