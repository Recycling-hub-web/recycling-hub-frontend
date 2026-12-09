import type { Metadata } from 'next';

import { CatalogItemFormView } from '../../../../../../components/features/catalog/components';

export const metadata: Metadata = {
  title: 'New catalog item — Recycling Hub Super Admin',
  robots: { index: false, follow: false },
};

export default function NewCatalogItemPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  return (
    <CatalogItemFormView
      basePath="/super-admin/catalog"
      defaultCategory={searchParams.category}
    />
  );
}
