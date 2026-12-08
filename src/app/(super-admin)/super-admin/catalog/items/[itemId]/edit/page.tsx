import type { Metadata } from 'next';

import { CatalogItemFormView } from '../../../../../../../components/features/catalog/components';

export const metadata: Metadata = {
  title: 'Edit catalog item — Recycling Hub Super Admin',
  robots: { index: false, follow: false },
};

export default function EditCatalogItemPage({
  params,
}: {
  params: { itemId: string };
}) {
  return (
    <CatalogItemFormView
      basePath="/super-admin/catalog"
      itemId={params.itemId}
    />
  );
}
