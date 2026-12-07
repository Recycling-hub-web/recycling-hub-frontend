'use client';

import { type FormEvent, useState } from 'react';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { ApiError } from '../../../../lib/api';
import { formatMYR } from '../../../../lib/money';
import { StatusFileUpload } from '../../../form/upload/StatusFileUpload';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { AlertBanner } from '../../../ui/AlertBanner';
import { Button } from '../../../ui/buttons/Button';
import { FormActions } from '../../../ui/buttons/FormActions';
import { AppDate } from '../../../ui/date/AppDate';
import { Modal } from '../../../ui/modal/Modal';
import {
  PayoutReferenceField,
  usePayoutReference,
} from '../../finance/payoutReference';
import { useUploadStorageFile } from '../../storageFiles/hooks';
import { claimPaymentTotal } from '../payment';
import { bulkPayClaims } from '../services/claimsService';
import { CLAIM_CATEGORY_LABELS, type ClaimListItem } from '../types';

type Props = {
  claims: ClaimListItem[];
  onClose: () => void;
  onPaid: () => void;
};

const BulkPayClaimsModal = ({ claims, onClose, onPaid }: Props) => {
  const { t, locale } = usePortalLocale();
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proof, setProof] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { execute: upload, loading: uploading } = useUploadStorageFile();
  const payout = usePayoutReference();
  const busy = saving || uploading;
  const driver = claims[0]?.driver;
  const total = claimPaymentTotal(claims);

  const handleProof = async (file: File) => {
    setError('');
    setProof('');
    setProofFile(file);
    try {
      const result = await upload(file);
      setProof(result.file_key);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not upload payment proof.',
      );
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !driver) return;
    setError('');
    if (!payout.trimmedReference) {
      setError('Enter the reference of the combined payment.');
      return;
    }
    setSaving(true);
    try {
      await bulkPayClaims({
        claim_ids: claims.map((claim) => claim.id),
        driver: driver.id,
        total_amount: total,
        payment_reference: payout.trimmedReference,
        payment_proof: proof,
        confirm_duplicate_reference: payout.confirmDuplicate,
      });
      onPaid();
    } catch (err) {
      if (payout.handleError(err)) return;
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not record payment. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!busy}
      size="lg"
      title={t('Pay selected expense claims')}
      subtitle={t('Record one cashless payment.')}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">{t('Total reimbursement')}</p>
            <p className="text-xl font-bold tabular-nums text-brand-800">
              {formatMYR(total)}
            </p>
          </div>
          <FormActions>
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              {t('Cancel')}
            </Button>
            <Button type="submit" form="bulk-pay-claims-form" disabled={busy}>
              {saving
                ? t('Saving…')
                : t(payout.confirmDuplicate ? 'Pay anyway' : 'Confirm payment')}
            </Button>
          </FormActions>
        </div>
      }
    >
      <ValidatedForm
        id="bulk-pay-claims-form"
        onSubmit={submit}
        noValidate
        className="space-y-4 py-2"
      >
        <AlertBanner message={t(error)} />
        <div className="rounded-xl bg-brand-50 p-4">
          <p className="text-xs text-slate-500">{t('Paying driver')}</p>
          <p className="mt-1 font-semibold text-slate-900">
            {driver?.full_name}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {t('{count} pending claims', { count: claims.length })}
          </p>
        </div>
        <ul
          aria-label={t('Selected claims')}
          className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4"
        >
          {claims.map((claim) => (
            <li
              key={claim.id}
              className="flex items-start justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">
                  {t(CLAIM_CATEGORY_LABELS[claim.category])}
                  {claim.vehicle ? ` · ${claim.vehicle.plate_number}` : ''}
                </p>
                <AppDate
                  locale={locale === 'bm' ? 'ms-MY' : 'en-GB'}
                  value={claim.date}
                  className="text-xs text-slate-500"
                />
              </div>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatMYR(claim.amount_approved ?? claim.amount_claimed)}
              </span>
            </li>
          ))}
        </ul>
        <PayoutReferenceField
          id="bulk_payment_reference"
          value={payout.reference}
          onChange={payout.setReference}
          duplicateWarning={payout.duplicateWarning}
          disabled={busy}
          helperText={t(
            'The reference of the combined DuitNow or bank transfer. It is saved against every selected claim.',
          )}
        />
        <div data-field="bulk_payment_proof">
          <StatusFileUpload
            compact
            id="bulk-claim-proof"
            label={t('Payment proof (optional)')}
            description={t(
              'Attach the transfer receipt if you have one. It is saved against every selected claim.',
            )}
            file={proofFile}
            onFileChange={handleProof}
            onRemove={() => {
              if (!busy) {
                setProofFile(null);
                setProof('');
              }
            }}
            onError={setError}
            disabled={busy}
            uploading={uploading}
          />
        </div>
      </ValidatedForm>
    </Modal>
  );
};

export { BulkPayClaimsModal };
