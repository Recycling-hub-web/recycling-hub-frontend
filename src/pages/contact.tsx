import type { ReactElement } from 'react';

import { ContactFormSection } from '../components/features/contact/components/ContactFormSection';
import { Meta } from '../components/layout/Meta';
import { ContactFaq } from '../components/public/contact/ContactFaq';
import { ReusableHero } from '../components/ui/hero';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const ContactPage: NextPageWithLayout = () => {
  const {
    contact: { hero },
    seo,
  } = useDictionary();

  return (
    <>
      <Meta {...seo.contact} />
      <ReusableHero
        headline={hero.headline}
        headlineAccent={hero.headlineAccent}
        description={hero.description}
      />
      <ContactFormSection />
      <ContactFaq />
    </>
  );
};

ContactPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light" floatingContact={false}>
    {page}
  </PublicLayout>
);

export default ContactPage;
