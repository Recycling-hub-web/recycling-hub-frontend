'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useState } from 'react';
import { LuArrowLeft, LuPackage, LuPencil } from 'react-icons/lu';

import { InputField } from '../../../form/fields/InputField';
import { SelectField } from '../../../form/fields/SelectField';
import { TextareaField } from '../../../form/fields/TextareaField';
import { SingleImageUpload } from '../../../form/upload/SingleImageUpload';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { PageContainer } from '../../../layout/PageContainer';
import { AlertBanner } from '../../../ui/AlertBanner';
import { Button } from '../../../ui/buttons/Button';
import { Card } from '../../../ui/card/Card';
import { IconTile } from '../../../ui/card/IconTile';
import { SectionCard } from '../../../ui/card/SectionCard';
import { DescriptionList } from '../../../ui/DescriptionList';
import { Loading } from '../../../ui/loading/Loading';
import { StepIndicator } from '../../../ui/navigation/StepIndicator';
import { PRICE_UNIT_OPTIONS, SHOW_PRICE_OPTIONS } from '../constants';
import { useCatalogItem, useCatalogItemForm } from '../hooks';
import type { FieldName } from '../models/catalogItemFormModel';
import { STEPS } from '../models/catalogItemFormModel';
import { formatItemPrices } from '../prices';
import { listCatalogCategories } from '../services/catalogService';
import type { CatalogBasePath, CatalogCategory } from '../types';

type CatalogItemFormViewProps = {
  basePath: Exclude<CatalogBasePath, '/staff/catalog'>;
  /** Edit this item; omit for a new one. */
  itemId?: string;
  /** Preselected category for a new item (?category=). */
  defaultCategory?: string;
};

/** Add or edit a catalog item: Item → Price → Review & save. */
const CatalogItemFormView = ({
  basePath,
  itemId,
  defaultCategory,
}: CatalogItemFormViewProps) => {
  const { item, loading, error } = useCatalogItem(itemId);
  const form = useCatalogItemForm({ basePath, item, defaultCategory });
  const { formData, errors, step, stepIndex, isLastStep, submitting } = form;
  const [categories, setCategories] = useState<CatalogCategory[]>([]);

  useEffect(() => {
    listCatalogCategories().then(setCategories);
  }, []);

  if (itemId && loading) return <Loading text="Loading item…" />;
  if (itemId && (error || !item)) {
    return <AlertBanner message={error || 'Item not found.'} />;
  }

  const editing = Boolean(item);
  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.is_active ? c.name : `${c.name} (inactive)`,
  }));
  const updateFormData = (fieldName: string, value: string) =>
    form.update(fieldName as FieldName, value as never);
  const field = {
    formData,
    errors: errors as Record<string, string>,
    updateFormData,
    disabled: submitting,
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLastStep) form.submit();
    else form.next();
  };

  const editButton = (index: number) => (
    <Button variant="secondary" size="sm" onClick={() => form.goTo(index)}>
      <LuPencil className="me-1.5 size-3.5" aria-hidden />
      Edit
      <span className="sr-only"> {STEPS[index]!.label.toLowerCase()}</span>
    </Button>
  );

  const prices = formatItemPrices({
    price_working: formData.price_working.trim() || null,
    price_not_working: formData.price_not_working.trim() || null,
    price_unit: formData.price_unit,
  });

  return (
    <PageContainer variant="form">
      <Link
        href={basePath}
        className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700 lg:mb-4 lg:min-h-0"
      >
        <LuArrowLeft className="size-4" />
        Back to catalog
      </Link>

      <Card className="overflow-visible">
        <header className="flex items-start gap-3 border-b border-slate-100 p-5">
          <IconTile icon={<LuPackage />} size="sm" />
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-neutral-950">
              {editing ? `Edit ${item!.name}` : 'New catalog item'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Fields marked <span className="text-red-600">*</span> are
              required. You can review everything before you save.
            </p>
          </div>
        </header>

        <div className="border-b border-slate-100 px-5 py-3">
          <StepIndicator
            label="Catalog item steps"
            steps={STEPS}
            current={stepIndex}
            completed={form.completed}
            reached={editing ? STEPS.length - 1 : form.reached}
            onStepClick={form.goTo}
          />
        </div>

        <ValidatedForm
          onSubmit={handleSubmit}
          validationMode="external"
          fieldErrors={errors as Record<string, string>}
          noValidate
        >
          <div key={step.id} className="p-5" data-step={step.id}>
            <h2 className="text-base font-semibold text-neutral-950">
              {step.label}
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              {step.description}
            </p>
            <AlertBanner message={form.apiError} />

            {step.id === 'item' && (
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <SelectField
                  label="Category"
                  field="category"
                  options={categoryOptions}
                  {...field}
                />
                <InputField
                  label="Name"
                  field="name"
                  placeholder="e.g. Laptops"
                  {...field}
                />
                <div className="sm:col-span-2">
                  <SingleImageUpload
                    label="Photo"
                    field="photo"
                    value={formData.photo}
                    onChange={(image) => form.update('photo', image)}
                    previewAlt={formData.name}
                    disabled={submitting}
                  />
                </div>
                <div className="sm:col-span-2">
                  <TextareaField
                    label="Short note"
                    field="note"
                    required={false}
                    placeholder="e.g. Any brand, working or not"
                    {...field}
                  />
                </div>
              </div>
            )}

            {step.id === 'price' && (
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <InputField
                  label="Max price, working"
                  field="price_working"
                  type="number"
                  prefix="RM"
                  required={false}
                  placeholder="Optional"
                  {...field}
                />
                <InputField
                  label="Max price, not working"
                  field="price_not_working"
                  type="number"
                  prefix="RM"
                  required={false}
                  placeholder="Optional"
                  {...field}
                />
                <SelectField
                  label="Price unit"
                  field="price_unit"
                  options={PRICE_UNIT_OPTIONS}
                  {...field}
                />
                <SelectField
                  label="Show price"
                  field="show_price"
                  options={SHOW_PRICE_OPTIONS}
                  {...field}
                />
                <p className="text-xs text-slate-500 sm:col-span-2">
                  Leave both prices empty, or set Show price to No, and the
                  website shows &ldquo;Get a quote&rdquo; for this item.
                </p>
              </div>
            )}

            {step.id === 'review' && (
              <div className="space-y-4">
                <SectionCard title="Item" action={editButton(0)}>
                  <div className="flex gap-4">
                    {formData.photo?.public_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={formData.photo.public_url}
                        alt={formData.name}
                        className="size-20 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <DescriptionList
                      items={[
                        {
                          label: 'Category',
                          value:
                            categoryOptions.find(
                              (o) => o.value === formData.category,
                            )?.label ?? '',
                        },
                        { label: 'Name', value: formData.name },
                        {
                          label: 'Photo',
                          value: formData.photo ? 'Added' : 'No photo',
                        },
                        { label: 'Short note', value: formData.note },
                      ]}
                    />
                  </div>
                </SectionCard>
                <SectionCard title="Price" action={editButton(1)}>
                  <DescriptionList
                    items={[
                      { label: 'Prices', value: prices || 'No price' },
                      {
                        label: 'Price unit',
                        value:
                          formData.price_unit === 'kg' ? 'Per kg' : 'Per item',
                      },
                      {
                        label: 'On the website',
                        value:
                          formData.show_price === 'true' && prices
                            ? 'Shows the price'
                            : 'Shows "Get a quote"',
                      },
                    ]}
                  />
                </SectionCard>
              </div>
            )}
          </div>

          <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-slate-100 bg-white/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
            <p
              className="text-sm font-semibold text-neutral-950"
              aria-live="polite"
            >
              Step {stepIndex + 1} of {STEPS.length}
            </p>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {stepIndex === 0 ? (
                <Button
                  href={basePath}
                  variant="secondary"
                  className="flex-1 sm:flex-none"
                >
                  Cancel
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={form.back}
                  disabled={submitting}
                  className="flex-1 sm:flex-none"
                >
                  Back
                </Button>
              )}
              <Button
                type="submit"
                disabled={
                  submitting || (isLastStep && editing && !form.changed)
                }
                className="flex-1 sm:flex-none"
              >
                {!isLastStep && 'Continue'}
                {isLastStep && (submitting ? 'Saving…' : 'Save item')}
              </Button>
            </div>
          </div>
        </ValidatedForm>
      </Card>
    </PageContainer>
  );
};

export { CatalogItemFormView };
