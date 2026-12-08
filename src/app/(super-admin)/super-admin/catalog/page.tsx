import type { Metadata } from 'next';

import { CatalogView } from '../../../../components/features/catalog/components';

export const metadata: Metadata = {
  title: 'What we collect — Recycling Hub Super Admin',
  robots: { index: false, follow: false },
};

export default function CatalogPage() {
  return <CatalogView basePath="/super-admin/catalog" canManage />;
}
