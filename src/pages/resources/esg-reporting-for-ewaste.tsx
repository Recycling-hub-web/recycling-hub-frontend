import type { ReactElement } from 'react';

import { ResourceDetailTemplate } from '../../components/public/resources/ResourceDetailTemplate';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const EsgReportingForEwastePage: NextPageWithLayout = () => (
  <>
    <ResourceDetailTemplate slug="esg-reporting-for-ewaste" />
  </>
);

EsgReportingForEwastePage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default EsgReportingForEwastePage;
