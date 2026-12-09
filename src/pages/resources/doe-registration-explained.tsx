import type { ReactElement } from 'react';

import { ResourceDetailTemplate } from '../../components/public/resources/ResourceDetailTemplate';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const DoeRegistrationExplainedPage: NextPageWithLayout = () => (
  <>
    <ResourceDetailTemplate slug="doe-registration-explained" />
  </>
);

DoeRegistrationExplainedPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default DoeRegistrationExplainedPage;
