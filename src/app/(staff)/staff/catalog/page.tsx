import type { Metadata } from 'next';

import { CatalogView } from '../../../../components/features/catalog/components';

export const metadata: Metadata = {
  title: 'What we collect — Recycling Hub Staff',
  robots: { index: false, follow: false },
};

// Staff can view the catalog; only Admin can change it.
export default function StaffCatalogPage() {
  return <CatalogView basePath="/staff/catalog" canManage={false} />;
}
