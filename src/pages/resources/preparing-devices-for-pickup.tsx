import type { ReactElement } from 'react';

import { ResourceDetailTemplate } from '../../components/public/resources/ResourceDetailTemplate';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { NextPageWithLayout } from '../../types/next';

const PreparingDevicesForPickupPage: NextPageWithLayout = () => (
  <>
    <ResourceDetailTemplate slug="preparing-devices-for-pickup" />
  </>
);

PreparingDevicesForPickupPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default PreparingDevicesForPickupPage;
