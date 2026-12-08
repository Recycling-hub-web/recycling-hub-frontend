'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import { InputField } from '../../../form/fields/InputField';
import { SelectField } from '../../../form/fields/SelectField';
import { TextareaField } from '../../../form/fields/TextareaField';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { PageContainer } from '../../../layout/PageContainer';
import { AlertBanner } from '../../../ui/AlertBanner';
import { Button } from '../../../ui/buttons/Button';
import { FormActions } from '../../../ui/buttons/FormActions';
import { Card } from '../../../ui/card/Card';
import { PageHeader } from '../../../ui/PageHeader';
import { useToast } from '../../../ui/toast/ToastContext';
import { NONE_PARENT } from '../constants';
import { useCreateCategory } from '../hooks';
import type { PriceFormState } from '../pricing';
import {
  EMPTY_PRICES,
  fitPriceUnit,
  pricesPayload,
  validatePrices,
} from '../pricing';
import { listCategories } from '../services/categoryService';
import type { QuantityUnit } from '../types';
import { MeasuredByField } from './MeasuredByField';
import { PricingFields } from './PricingFields';

type FormState = {
  name: string;
  description: string;
  parent: string;
  allowed_quantity_units: QuantityUnit[];
};

const INITIAL_STATE: FormState = {
  name: '',
  description: '',
  parent: NONE_PARENT,
  allowed_quantity_units: ['kg'],
};

type CreateCategoryViewProps = {
  basePath:
    | '/admin/categories'
    | '/staff/categories'
    | '/super-admin/categories';
};

// Full page, not a modal — same footing as CreateUserView, since a
// category is a standalone record with its own detail page to land on
// afterwards, not a quick inline add.
const CreateCategoryView = ({ basePath }: CreateCategoryViewProps) => {
  const router = useRouter();
  const toast = useToast();
  const {
    execute: createCategory,
    loading: submitting,
    error,
  } = useCreateCategory();
  const [formData, setFormData] = useState<FormState>(INITIAL_STATE);
  const [prices, setPrices] = useState<PriceFormState>({
    ...EMPTY_PRICES,
    price_unit: fitPriceUnit('unit', INITIAL_STATE.allowed_quantity_units),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [parentOptions, setParentOptions] = useState<
    { value: string; label: string }[]
  >([{ value: NONE_PARENT, label: 'None — top-level category' }]);

  useEffect(() => {
    // Every category as a parent option, not just the first page of 12
    // (200 is the backend's max page size).
    listCategories({ page: 1, pageSize: 200 }).then((data) => {
      setParentOptions([
        { value: NONE_PARENT, label: 'None — top-level category' },
        ...data.results.map((c) => ({ value: c.id, label: c.name })),
      ]);
    });
  }, []);

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const updatePrice = (field: keyof PriceFormState, value: string) => {
    setPrices((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (data: FormState): boolean => {
    const nextErrors: Record<string, string> = validatePrices(prices);
    if (!data.name.trim()) nextErrors.name = 'Name is required.';
    if (!data.allowed_quantity_units.length) {
      nextErrors.allowed_quantity_units = 'Choose at least one unit.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // Validation error: stay on this page, keep entered values, show
    // inline errors — never navigate away.
    if (!validate(formData)) return;

    try {
      const category = await createCategory({
        name: formData.name,
        description: formData.description || undefined,
        parent: formData.parent === NONE_PARENT ? null : formData.parent,
        allowed_quantity_units: formData.allowed_quantity_units,
        ...pricesPayload(prices),
      });
      toast.success('Category created', `${formData.name} has been added.`);
      router.push(`${basePath}/${category.id}`);
    } catch {
      // useCreateCategory already captured the message in `error`, shown below.
    }
  };

  return (
    <PageContainer variant="form">
      <Link
        href={basePath}
        className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700 lg:mb-4 lg:min-h-0"
      >
        <LuArrowLeft className="size-4" />
        Back to categories
      </Link>

      <PageHeader
        title="New category"
        subtitle="Add a material category used across pickup requests."
      />

      <Card className="p-5">
        <ValidatedForm onSubmit={handleSubmit}>
          <AlertBanner message={error} />

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <InputField
              label="Name"
              field="name"
              placeholder="e.g. Plastic Bottles"
              formData={formData}
              errors={errors}
              updateFormData={updateFormData}
              disabled={submitting}
            />
            <SelectField
              label="Parent category"
              field="parent"
              required={false}
              options={parentOptions}
              formData={formData}
              errors={errors}
              updateFormData={updateFormData}
              disabled={submitting}
            />
            <div className="sm:col-span-2">
              <MeasuredByField
                value={formData.allowed_quantity_units}
                onChange={(units) => {
                  setFormData((prev) => ({
                    ...prev,
                    allowed_quantity_units: units,
                  }));
                  setPrices((prev) => ({
                    ...prev,
                    price_unit: fitPriceUnit(prev.price_unit, units),
                  }));
                  setErrors((prev) => ({
                    ...prev,
                    allowed_quantity_units: '',
                  }));
                }}
                error={errors.allowed_quantity_units}
                disabled={submitting}
              />
            </div>
            <div className="sm:col-span-2">
              <TextareaField
                label="Description"
                field="description"
                required={false}
                placeholder="What belongs in this category…"
                formData={formData}
                errors={errors}
                updateFormData={updateFormData}
              />
            </div>
            <PricingFields
              value={prices}
              allowedUnits={formData.allowed_quantity_units}
              errors={errors}
              onChange={updatePrice}
              disabled={submitting}
            />
          </div>

          <FormActions className="pt-2">
            <Button href={basePath} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create category'}
            </Button>
          </FormActions>
        </ValidatedForm>
      </Card>
    </PageContainer>
  );
};

export { CreateCategoryView };
