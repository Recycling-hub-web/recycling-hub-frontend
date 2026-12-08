'use client';

import { type FormEvent, useEffect, useState } from 'react';

import { ApiError } from '../../../../lib/api';
import { InputField } from '../../../form/fields/InputField';
import { SelectField } from '../../../form/fields/SelectField';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { AlertBanner } from '../../../ui/AlertBanner';
import { Button } from '../../../ui/buttons/Button';
import { FormActions } from '../../../ui/buttons/FormActions';
import { Modal } from '../../../ui/modal/Modal';
import { ICON_OPTIONS } from '../constants';
import {
  createCatalogCategory,
  updateCatalogCategory,
} from '../services/catalogService';
import type { CatalogCategory, CatalogIcon } from '../types';

type FormState = {
  name: string;
  description: string;
  icon: CatalogIcon;
  is_active: 'true' | 'false';
};

const STATUS_OPTIONS = [
  { value: 'true', label: 'Active — shown on the website' },
  { value: 'false', label: 'Inactive — hidden' },
];

type CategoryDialogProps = {
  open: boolean;
  /** Edit this category; null adds a new one. */
  category: CatalogCategory | null;
  onClose: () => void;
  onSaved: (message: string) => void;
};

const fromCategory = (category: CatalogCategory | null): FormState => ({
  name: category?.name ?? '',
  description: category?.description ?? '',
  icon: category?.icon ?? 'plug',
  is_active: category && !category.is_active ? 'false' : 'true',
});

/** Add or edit a catalog category in a dialog. */
const CategoryDialog = ({
  open,
  category,
  onClose,
  onSaved,
}: CategoryDialogProps) => {
  const [formData, setFormData] = useState<FormState>(fromCategory(category));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFormData(fromCategory(category));
    setErrors({});
    setApiError('');
  }, [open, category]);

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const initial = fromCategory(category);
  const changed =
    !category ||
    (Object.keys(initial) as (keyof FormState)[]).some(
      (key) => initial[key] !== formData[key],
    );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!formData.name.trim()) nextErrors.name = 'Name is required.';
    if (formData.description.length > 255)
      nextErrors.description = 'Keep it under 255 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    setApiError('');
    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      icon: formData.icon,
      is_active: formData.is_active === 'true',
    };
    try {
      if (category) {
        await updateCatalogCategory(category.id, payload);
        onSaved('Category saved');
      } else {
        await createCatalogCategory(payload);
        onSaved('Category added');
      }
    } catch (err) {
      setApiError(
        err instanceof ApiError ? err.message : 'Could not save this category.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const field = { formData, errors, updateFormData, disabled: submitting };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={category ? 'Edit category' : 'New category'}
      size="md"
    >
      <ValidatedForm
        onSubmit={handleSubmit}
        validationMode="external"
        fieldErrors={errors}
        noValidate
      >
        <AlertBanner message={apiError} />
        <InputField
          label="Name"
          field="name"
          placeholder="e.g. Computers"
          {...field}
        />
        <InputField
          label="Short description"
          field="description"
          required={false}
          placeholder="e.g. Laptops, desktops and peripherals"
          {...field}
        />
        <SelectField
          label="Icon"
          field="icon"
          options={ICON_OPTIONS}
          {...field}
        />
        {category && (
          <SelectField
            label="Status"
            field="is_active"
            options={STATUS_OPTIONS}
            {...field}
          />
        )}
        <FormActions className="pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting || !changed}>
            {submitting ? 'Saving…' : 'Save category'}
          </Button>
        </FormActions>
      </ValidatedForm>
    </Modal>
  );
};

export { CategoryDialog };
