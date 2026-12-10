import type { ReactElement } from 'react';

import { Meta } from '../components/layout/Meta';
import { NotFoundContent } from '../components/public/not-found/NotFoundContent';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

/** Shown when a public page returns notFound (e.g. an unknown blog
 * slug). Unmatched URLs are handled by app/not-found, same design. */
const NotFoundPage: NextPageWithLayout = () => {
  const { notFound, nav } = useDictionary();

  return (
    <>
      <Meta title={notFound.title} description={notFound.description} noindex />
      <NotFoundContent
        heading={notFound.heading}
        body={notFound.body}
        homeLabel={notFound.home}
        pickupLabel={nav.requestPickup}
        contactLabel={nav.contact}
        className="pb-20 pt-[calc(70px+4rem)] md:pb-28 md:pt-[calc(80px+6rem)]"
      />
    </>
  );
};

NotFoundPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default NotFoundPage;
