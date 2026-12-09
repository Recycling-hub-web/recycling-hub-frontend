import type { ReactElement } from 'react';

import { ResourceDetailTemplate } from '../../components/public/resources/ResourceDetailTemplate';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const CertifiedDataDestructionGuidePage: NextPageWithLayout = () => (
  <>
    <ResourceDetailTemplate slug="certified-data-destruction-guide" />
  </>
);

CertifiedDataDestructionGuidePage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default CertifiedDataDestructionGuidePage;
