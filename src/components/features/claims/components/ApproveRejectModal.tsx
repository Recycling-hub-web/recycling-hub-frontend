'use client';

import { type FormEvent, useState } from 'react';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { ApiError } from '../../../../lib/api';
import { formatMYR } from '../../../../lib/money';
import { InputField } from '../../../form/fields/InputField';
import { TextareaField } from '../../../form/fields/TextareaField';
import { StatusFileUpload } from '../../../form/upload/StatusFileUpload';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { AlertBanner } from '../../../ui/AlertBanner';
import { FormActions } from '../../../ui/buttons/FormActions';
import { Modal } from '../../../ui/modal/Modal';
import {
  PayoutReferenceField,
  usePayoutReference,
} from '../../finance/payoutReference';
import { useUploadStorageFile } from '../../storageFiles/hooks';
import { useApproveClaim, useRejectClaim } from '../hooks';
import type { ClaimListItem } from '../types';

type ApproveRejectModalProps = {
  claim: ClaimListItem;
  /** Which action this instance performs — the two share a lot of modal
   * chrome but need different fields/validation, so one component
   * with a mode switch beats two near-duplicate modals. */
  mode: 'approve' | 'reject';
  open: boolean;
  onClose: () => void;
  onDone: () => void;
};

/** Accounting/admin's combined approval/payment (payment reference
 * required, proof optional)
 * and Reject (rejection reason
 * required) actions, both opened from ClaimDetailsView's
 * ActionsDropdown. */
const ApproveRejectModal = ({
  claim,
  mode,
  open,
  onClose,
  onDone,
}: ApproveRejectModalProps) => {
  const { t } = usePortalLocale();
  const { execute: approve, loading: approving } = useApproveClaim();
  const { execute: reject, loading: rejecting } = useRejectClaim();
  const [amountApproved, setAmountApproved] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');
  const [paymentProof, setPaymentProof] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const { execute: upload, loading: uploading } = useUploadStorageFile();
  const payout = usePayoutReference();

  const handleProofChange = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setPaymentProof('');
    setProofFile(file);
    try {
      const result = await upload(file);
      setPaymentProof(result.file_key);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not upload payment proof.',
      );
    }
  };

  const submitting = approving || rejecting;
  let submitButtonLabel = 'Reject';
  if (mode === 'approve') {
    submitButtonLabel = payout.confirmDuplicate
      ? 'Confirm & mark as paid'
      : 'Approve & mark as paid';
  }
  if (submitting) submitButtonLabel = 'Saving…';

  const handleClose = () => {
    if (submitting || uploading) return;
    setPaymentProof('');
    setProofFile(null);
    payout.reset();
    setAmountApproved('');
    setRejectionReason('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (submitting || uploading) return;
    try {
      if (mode === 'approve') {
        if (!payout.trimmedReference) {
          setError(
            'Enter the payment reference before marking this claim as paid.',
          );
          return;
        }
        await approve(claim.id, {
          paymentReference: payout.trimmedReference,
          paymentProof,
          amountApproved: amountApproved.trim()
            ? Number(amountApproved)
            : undefined,
          confirmDuplicateReference: payout.confirmDuplicate,
        });
      } else {
        if (!rejectionReason.trim()) {
          setError('A rejection reason is required.');
          return;
        }
        await reject(claim.id, rejectionReason);
      }
      onDone();
      handleClose();
    } catch (err) {
      if (payout.handleError(err)) return;
      const fallback =
        mode === 'approve'
          ? 'Could not approve and pay this claim. Please try again.'
          : 'Could not reject this claim. Please try again.';
      setError(err instanceof ApiError ? err.message : fallback);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        mode === 'approve' ? t('Approve & mark as paid') : t('Reject claim')
      }
      subtitle={
        mode === 'approve'
          ? t(
              'Record the payment reference. Approval and payment are saved together.',
            )
          : t('A reason is required so the driver knows why.')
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
            form="approve-reject-form"
            disabled={submitting || uploading}
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t(submitButtonLabel)}
          </button>
        </FormActions>
      }
    >
      <ValidatedForm
        id="approve-reject-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-1"
      >
        <AlertBanner message={t(error)} />

        {mode === 'approve' ? (
          <>
            <InputField
              label={t('Amount approved')}
              field="amount_approved"
              type="number"
              prefix="RM"
              required={false}
              placeholder={t('Default: {amount}', {
                amount: formatMYR(
                  claim.amount_approved ?? claim.amount_claimed,
                ),
              })}
              formData={{ amount_approved: amountApproved }}
              updateFormData={(_field, value) => setAmountApproved(value)}
              disabled={submitting || uploading}
            />
            <p className="-mt-3 mb-4 text-xs text-slate-600">
              {t('Leave blank to use {amount}.', {
                amount: formatMYR(
                  claim.amount_approved ?? claim.amount_claimed,
                ),
              })}
            </p>
            <PayoutReferenceField
              id="payment_reference"
              value={payout.reference}
              onChange={payout.setReference}
              duplicateWarning={payout.duplicateWarning}
              disabled={submitting || uploading}
            />
            <div className="mb-4" data-field="payment_proof">
              <StatusFileUpload
                id="claim-payment-proof-input"
                label={t('Payment proof (optional)')}
                description={t(
                  'Attach a receipt if you have one. The reference is enough.',
                )}
                file={proofFile}
                onFileChange={handleProofChange}
                onRemove={() => {
                  if (submitting || uploading) return;
                  setProofFile(null);
                  setPaymentProof('');
                  setError('');
                }}
                onError={setError}
                disabled={submitting || uploading}
                uploading={uploading}
              />
            </div>
          </>
        ) : (
          <TextareaField
            label={t('Rejection reason')}
            field="rejection_reason"
            placeholder={t('Why this claim is being rejected')}
            formData={{ rejection_reason: rejectionReason }}
            updateFormData={(_field, value) => setRejectionReason(value)}
            disabled={submitting || uploading}
          />
        )}
      </ValidatedForm>
    </Modal>
  );
};

export { ApproveRejectModal };
