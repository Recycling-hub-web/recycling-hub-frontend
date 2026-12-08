import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ApiError } from '../../../../lib/api';
import { useToast } from '../../../ui/toast/ToastContext';
import {
  emptyForm,
  type FieldName,
  formFromItem,
  type FormState,
  hasChanges,
  type StepId,
  STEPS,
  toPayload,
  validateStep,
} from '../models/catalogItemFormModel';
import {
  createCatalogItem,
  updateCatalogItem,
} from '../services/catalogService';
import type { CatalogBasePath, CatalogItem } from '../types';

/** State and step navigation for the catalog item step form (new or
 * edit). Each Continue checks only the current step; Save re-checks all. */
const useCatalogItemForm = ({
  basePath,
  item,
  defaultCategory,
}: {
  basePath: CatalogBasePath;
  item: CatalogItem | null;
  defaultCategory?: string;
}) => {
  const router = useRouter();
  const toast = useToast();
  const [formData, setFormData] = useState<FormState>(() =>
    emptyForm(defaultCategory),
  );
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [stepIndex, setStepIndex] = useState(0);
  const [reached, setReached] = useState(0);
  const [completed, setCompleted] = useState<Set<StepId>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (item) setFormData(formFromItem(item));
  }, [item]);

  const step = STEPS[stepIndex]!;
  const isLastStep = stepIndex === STEPS.length - 1;
  const changed = item ? hasChanges(formData, item) : true;

  const update = <K extends FieldName>(field: K, value: FormState[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const goTo = (index: number) => {
    setStepIndex(index);
    setReached((prev) => Math.max(prev, index));
  };

  const next = () => {
    const stepErrors = validateStep(step.id, formData);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length) return;
    setCompleted((prev) => new Set(prev).add(step.id));
    goTo(stepIndex + 1);
  };

  const back = () => setStepIndex((prev) => Math.max(0, prev - 1));

  const submit = async () => {
    // Re-check every step; land on the first one with a problem.
    const firstBad = STEPS.findIndex(
      (s) => Object.keys(validateStep(s.id, formData)).length > 0,
    );
    if (firstBad !== -1) {
      setErrors(validateStep(STEPS[firstBad]!.id, formData));
      setStepIndex(firstBad);
      return;
    }
    setSubmitting(true);
    setApiError('');
    try {
      if (item) {
        await updateCatalogItem(item.id, toPayload(formData));
        toast.success('Item saved', `${formData.name.trim()} was updated.`);
      } else {
        await createCatalogItem(toPayload(formData));
        toast.success(
          'Item added',
          `${formData.name.trim()} is in the catalog.`,
        );
      }
      router.push(basePath);
    } catch (err) {
      setApiError(
        err instanceof ApiError ? err.message : 'Could not save this item.',
      );
      setSubmitting(false);
    }
  };

  return {
    formData,
    errors,
    update,
    step,
    stepIndex,
    reached,
    completed,
    isLastStep,
    goTo,
    next,
    back,
    submit,
    submitting,
    apiError,
    changed,
  };
};

export { useCatalogItemForm };
