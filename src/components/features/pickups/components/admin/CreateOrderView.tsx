'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import { requesterName } from '@/components/features/pickups/utils/requesterName';

import { usePortalLocale } from '../../../../../contexts/PortalLocaleContext';
import { localizeErrors } from '../../../../../lib/localizeErrors';
import { ValidatedForm } from '../../../../form/ValidatedForm';
import { PageContainer } from '../../../../layout/PageContainer';
import { AlertBanner } from '../../../../ui/AlertBanner';
import { Button } from '../../../../ui/buttons/Button';
import { FormActions } from '../../../../ui/buttons/FormActions';
import { Card } from '../../../../ui/card/Card';
import { Loading } from '../../../../ui/loading/Loading';
import { PageHeader } from '../../../../ui/PageHeader';
import { useToast } from '../../../../ui/toast/ToastContext';
import {
  useCreateOrder,
  usePickupCategories,
  usePickupRequest,
} from '../../hooks';
import type { PickupRequestItemInput } from '../../services/pickupService';
import { hasItemErrors, validateItems } from '../../units';
import { PickupCategoryStatus } from '../shared/PickupCategoryStatus';
import { PickupItemsFieldArray } from '../shared/PickupItemsFieldArray';
import {
  type OrderPhoto,
  PickupPhotosUploader,
} from '../shared/PickupPhotosUploader';

type CreateOrderViewProps = {
  pickupRequestId: string;
  /** Back to the parent request's own details page (e.g.
   * /admin/pickup-requests). */
  requestsBasePath:
    | '/admin/pickup-requests'
    | '/staff/pickup-requests'
    | '/super-admin/pickup-requests';
};

// Like the old CreatePickupRequestView, minus the contact/address
// fields (those live on the parent PickupRequest now) and with items
// optional (no client-side allow_empty=False gate) — see
// OrderCreateSerializer on the backend. Scoped under a pickupRequestId
// route param; posts to POST /pickup-requests/{id}/orders/.
const CreateOrderView = ({
  pickupRequestId,
  requestsBasePath,
}: CreateOrderViewProps) => {
  const { t } = usePortalLocale();
  const router = useRouter();
  const toast = useToast();
  const {
    request: pickupRequest,
    loading: loadingRequest,
    error: loadError,
  } = usePickupRequest(pickupRequestId);
  const { execute: createOrder, loading: submitting, error } = useCreateOrder();
  const {
    options: categoryOptions,
    unitsByCategory,
    loading: loadingCategories,
    error: categoriesError,
    refetch: retryCategories,
  } = usePickupCategories();
  const [items, setItems] = useState<PickupRequestItemInput[]>([]);
  const [itemErrors, setItemErrors] = useState<Record<string, string>[]>([]);
  const [photos, setPhotos] = useState<OrderPhoto[]>([]);
  const [photoError, setPhotoError] = useState('');

  const validate = (): boolean => {
    const nextItemErrors = validateItems(items, unitsByCategory);
    setItemErrors(nextItemErrors);
    const nextPhotoError = photos.length
      ? ''
      : 'Add at least one photo of the materials.';
    setPhotoError(nextPhotoError);
    return !hasItemErrors(nextItemErrors) && !nextPhotoError;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const order = await createOrder(pickupRequestId, {
        items: items.length
          ? items.map((item) => ({
              category: item.category,
              estimated_quantity: item.estimated_quantity?.trim() || undefined,
              quantity_unit: item.quantity_unit?.trim() || undefined,
            }))
          : undefined,
        photos: photos.map((p) => p.file_key),
      });
      toast.success(
        t('Order created'),
        t('Order {value0} has been created.', { value0: order.code }),
      );
      // Orders live on their request's page — open the new one there.
      router.push(`${requestsBasePath}/${pickupRequestId}?order=${order.id}`);
    } catch {
      // useCreateOrder already captured the message in `error`, shown
      // below.
    }
  };

  if (loadingRequest) return <Loading text={t('Loading pickup request…')} />;

  if (loadError || !pickupRequest) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {loadError || t('Pickup request not found.')}
      </div>
    );
  }

  return (
    <PageContainer variant="form">
      <Link
        href={`${requestsBasePath}/${pickupRequestId}`}
        className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700 lg:mb-4 lg:min-h-0"
      >
        <LuArrowLeft className="size-4" />
        {t('Back to pickup request')}
      </Link>

      <PageHeader
        title={t('Create order')}
        subtitle={t(
          "For {value0}'s pickup request — materials/items are optional here and can be added later.",
          {
            value0: requesterName(pickupRequest.full_name, pickupRequest.code),
          },
        )}
      />

      <Card className="p-5">
        <ValidatedForm onSubmit={handleSubmit}>
          <AlertBanner message={t(error ?? '')} />

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <PickupCategoryStatus
              loading={loadingCategories}
              error={categoriesError}
              count={categoryOptions.length}
              onRetry={retryCategories}
            />
            <PickupItemsFieldArray
              items={items}
              onChange={setItems}
              categoryOptions={categoryOptions}
              unitsByCategory={unitsByCategory}
              loadingCategories={loadingCategories}
              disabled={submitting}
              errors={localizeErrors(itemErrors, t)}
              labels={{
                itemsSection: 'Materials (optional)',
                category: 'Material category',
                estimatedQuantity: 'Estimated quantity',
                estimatedQuantityPlaceholder: 'e.g. 5',
                quantityUnit: 'Quantity unit',
                quantityUnitPlaceholder: 'e.g. kg',
                addItem: 'Add another item',
                removeItem: 'Remove',
                itemHeading: 'Item',
              }}
            />
            <div className="sm:col-span-2">
              <PickupPhotosUploader
                value={photos}
                onChange={(next) => {
                  setPhotos(next);
                  if (next.length) setPhotoError('');
                }}
                disabled={submitting}
                error={photoError}
              />
            </div>
          </div>

          <FormActions className="pt-5">
            <Button
              href={`${requestsBasePath}/${pickupRequestId}`}
              variant="secondary"
            >
              {t('Cancel')}
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? t('Creating…') : t('Create order')}
            </Button>
          </FormActions>
        </ValidatedForm>
      </Card>
    </PageContainer>
  );
};

export { CreateOrderView };
