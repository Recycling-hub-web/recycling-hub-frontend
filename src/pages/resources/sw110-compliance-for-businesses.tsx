import type { ReactElement } from 'react';

import { ResourceDetailTemplate } from '../../components/public/resources/ResourceDetailTemplate';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const Sw110ComplianceForBusinessesPage: NextPageWithLayout = () => (
  <>
    <ResourceDetailTemplate slug="sw110-compliance-for-businesses" />
  </>
);

Sw110ComplianceForBusinessesPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default Sw110ComplianceForBusinessesPage;
