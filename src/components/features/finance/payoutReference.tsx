'use client';

import { useState } from 'react';

import { usePortalLocale } from '../../../contexts/PortalLocaleContext';
import { ApiError } from '../../../lib/api';
import { InputField } from '../../form/fields/InputField';
import { AlertBanner } from '../../ui/AlertBanner';

/** Company-account payouts (expense claims, driver reimbursements) are
 * recorded by their bank/DuitNow transaction reference; the proof file
 * is optional. Shared by the claim approve, claim bulk-pay and finance
 * reimburse modals. */

const REFERENCE_MAX_LENGTH = 100;

/** The API refuses a reference already recorded on another payout with
 * `code: "duplicate_reference"` until the payer confirms it. */
const isDuplicateReferenceError = (err: unknown): err is ApiError =>
  err instanceof ApiError &&
  !!err.data &&
  typeof err.data === 'object' &&
  (err.data as Record<string, unknown>).code === 'duplicate_reference';

/** Reference value + the "already used" confirmation state. Editing the
 * reference clears a pending confirmation, so a confirm only ever
 * applies to the exact reference the warning was about. */
const usePayoutReference = () => {
  const [reference, setReferenceValue] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState('');

  const setReference = (value: string) => {
    setReferenceValue(value);
    setDuplicateWarning('');
  };

  const reset = () => {
    setReferenceValue('');
    setDuplicateWarning('');
  };

  /** Returns true when the error was a duplicate warning (now shown). */
  const handleError = (err: unknown) => {
    if (!isDuplicateReferenceError(err)) return false;
    setDuplicateWarning(err.message);
    return true;
  };

  return {
    reference,
    trimmedReference: reference.trim(),
    setReference,
    reset,
    duplicateWarning,
    /** Send as `confirm_duplicate_reference` on the next submit. */
    confirmDuplicate: !!duplicateWarning,
    handleError,
  };
};

type PayoutReferenceFieldProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  duplicateWarning: string;
  disabled?: boolean;
  helperText?: string;
};

const PayoutReferenceField = ({
  id,
  value,
  onChange,
  duplicateWarning,
  disabled,
  helperText,
}: PayoutReferenceFieldProps) => {
  const { t } = usePortalLocale();
  return (
    <>
      <InputField
        label={t('Payment reference')}
        field={id}
        required
        placeholder={t('e.g. DuitNow or bank transfer reference')}
        formData={{ [id]: value }}
        updateFormData={(_field, next) => onChange(next)}
        maxLength={REFERENCE_MAX_LENGTH}
        disabled={disabled}
      />
      {/* InputField only shows helperText on disabled fields. */}
      <p className="-mt-3 mb-4 text-xs text-slate-600">
        {helperText ??
          t('The transaction reference from the company bank account.')}
      </p>
      <AlertBanner
        variant="warning"
        message={
          duplicateWarning
            ? `${duplicateWarning} ${t('Press the button again to confirm.')}`
            : ''
        }
      />
    </>
  );
};

export {
  isDuplicateReferenceError,
  PayoutReferenceField,
  REFERENCE_MAX_LENGTH,
  usePayoutReference,
};
