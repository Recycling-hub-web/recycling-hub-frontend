import type { ReactElement } from 'react';

import { ResourceDetailTemplate } from '../../components/public/resources/ResourceDetailTemplate';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const UnderstandingYourCertificatePage: NextPageWithLayout = () => (
  <>
    <ResourceDetailTemplate slug="understanding-your-certificate" />
  </>
);

UnderstandingYourCertificatePage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default UnderstandingYourCertificatePage;
