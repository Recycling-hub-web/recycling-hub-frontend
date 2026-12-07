'use client';

import { type FormEvent, useState } from 'react';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { ApiError } from '../../../../lib/api';
import { StatusFileUpload } from '../../../form/upload/StatusFileUpload';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { AlertBanner } from '../../../ui/AlertBanner';
import { FormActions } from '../../../ui/buttons/FormActions';
import { Modal } from '../../../ui/modal/Modal';
import { useUploadStorageFile } from '../../storageFiles/hooks';
import { useVerifyReimburse } from '../hooks';
import { PayoutReferenceField, usePayoutReference } from '../payoutReference';

type ReimburseModalProps = {
  /** One or many — the same action either way (see
   * FinanceRecordViewSet.verify_reimburse). */
  ids: string[];
  open: boolean;
  onClose: () => void;
  onReimbursed: () => void;
};

/** Verify & Reimburse — one required payment reference (and an optional
 * proof file) for the whole batch, not per record. The API refuses a
 * reimbursement without the reference. */
const ReimburseModal = ({
  ids,
  open,
  onClose,
  onReimbursed,
}: ReimburseModalProps) => {
  const { t } = usePortalLocale();
  const { execute: verifyReimburse, loading: submitting } =
    useVerifyReimburse();
  const { execute: upload, loading: uploading } = useUploadStorageFile();
  const payout = usePayoutReference();
  const [proofKey, setProofKey] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [apiError, setApiError] = useState('');
  const [recordErrors, setRecordErrors] = useState<
    { order: string; reason: string }[]
  >([]);

  const handleClose = () => {
    if (submitting || uploading) return;
    setProofKey('');
    setProofFile(null);
    payout.reset();
    setApiError('');
    setRecordErrors([]);
    onClose();
  };

  const handleProofChange = async (file: File | undefined) => {
    if (!file) return;
    setProofFile(file);
    setProofKey('');
    setApiError('');
    setRecordErrors([]);
    try {
      const result = await upload(file);
      setProofKey(result.file_key);
    } catch (err) {
      setApiError(
        err instanceof ApiError
          ? err.message
          : t('Could not upload the proof. Please try again.'),
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError('');
    setRecordErrors([]);
    if (submitting || uploading) return;
    if (!payout.trimmedReference) {
      setApiError(t('Enter the payment reference before reimbursing.'));
      return;
    }
    try {
      await verifyReimburse(ids, {
        reference: payout.trimmedReference,
        proof: proofKey,
        confirmDuplicateReference: payout.confirmDuplicate,
      });
      onReimbursed();
      handleClose();
    } catch (err) {
      if (payout.handleError(err)) return;
      setApiError(
        err instanceof ApiError
          ? err.message
          : t('Could not verify and reimburse this. Please try again.'),
      );
      if (
        err instanceof ApiError &&
        err.data &&
        typeof err.data === 'object' &&
        'records' in err.data &&
        Array.isArray(err.data.records)
      ) {
        setRecordErrors(
          err.data.records.flatMap((record: unknown) => {
            if (!record || typeof record !== 'object') return [];
            const item = record as Record<string, unknown>;
            return typeof item.order === 'string' &&
              typeof item.reason === 'string'
              ? [{ order: item.order, reason: item.reason }]
              : [];
          }),
        );
      }
    }
  };

  const count = ids.length;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={t('Verify & Reimburse')}
      subtitle={
        count === 1
          ? t('Confirm this driver has been paid back.')
          : t(
              'Review and record payment for {count} orders. One reference covers this batch.',
              { count },
            )
      }
      footer={
        <FormActions>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting || uploading}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('Cancel')}
          </button>
          <button
            type="submit"
            form="reimburse-form"
            disabled={submitting || uploading}
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? t('Saving…')
              : t(
                  payout.confirmDuplicate
                    ? 'Reimburse anyway'
                    : 'Verify & Reimburse',
                )}
          </button>
        </FormActions>
      }
    >
      <ValidatedForm
        id="reimburse-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-1"
      >
        <AlertBanner message={apiError} />
        {recordErrors.length > 0 && (
          <ul
            className="mb-4 space-y-2 rounded-xl bg-red-50 p-4 text-sm text-red-800"
            aria-label={t('Records requiring attention')}
          >
            {recordErrors.map((record) => (
              <li key={record.order}>
                <strong>{record.order}</strong> : {record.reason}
              </li>
            ))}
          </ul>
        )}

        <PayoutReferenceField
          id="reimbursement_reference"
          value={payout.reference}
          onChange={payout.setReference}
          duplicateWarning={payout.duplicateWarning}
          disabled={submitting || uploading}
          helperText={
            count === 1
              ? t('The transaction reference of the pay-back to the driver.')
              : t('One reference for all {count} records.', { count })
          }
        />
        <div className="mb-4" data-field="reimbursement_proof">
          <StatusFileUpload
            id="reimburse-proof-input"
            label={t('Reimbursement proof (optional)')}
            description={t('Attach a receipt if you have one.')}
            file={proofFile}
            onFileChange={handleProofChange}
            onRemove={() => {
              if (submitting || uploading) return;
              setProofFile(null);
              setProofKey('');
              setApiError('');
              setRecordErrors([]);
            }}
            onError={setApiError}
            disabled={submitting || uploading}
            uploading={uploading}
          />
        </div>
      </ValidatedForm>
    </Modal>
  );
};

export { ReimburseModal };
