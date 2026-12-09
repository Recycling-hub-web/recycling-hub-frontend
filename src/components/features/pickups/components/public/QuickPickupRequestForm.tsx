'use client';

import { type FormEvent, useState } from 'react';
import { LuBuilding2, LuSmartphone } from 'react-icons/lu';

import {
  joinPhoneNumber,
  validatePhoneNumber,
} from '../../../../../constants/dialCodes';
import { useDictionary } from '../../../../../hooks/useDictionary';
import { ApiError } from '../../../../../lib/api';
import { PhoneInputField } from '../../../../form/fields/PhoneInputField';
import { ValidatedForm } from '../../../../form/ValidatedForm';
import { Button } from '../../../../ui/buttons/Button';
import { FadeIn } from '../../../../ui/FadeIn';
import { useCreateQuickPickupRequest } from '../../hooks';
import { type PickupRequestType } from '../../types';
import { PickupRequestConfirmation } from './PickupRequestConfirmation';

const REQUEST_TYPE_ICONS = {
  individual: LuSmartphone,
  business: LuBuilding2,
} as const;

type FormState = {
  request_type: PickupRequestType;
  phone_dial_code: string;
  phone_local: string;
};

const INITIAL_STATE: FormState = {
  request_type: 'individual',
  phone_dial_code: '+60',
  phone_local: '',
};

/** The low-friction alternative to PublicPickupRequestForm — just a
 * type and a phone number, no name/email/category/address. Posts to the
 * separate PickupQuickRequest endpoint (not CollectionRequest directly —
 * see the quick-pickup-requests plan for why); staff complete the rest
 * later via CreatePickupRequestView's convert path, which links back to
 * this same submission. */
type QuickPickupRequestFormProps = {
  /** Just the card, for a page that lays it out itself (Home). */
  bare?: boolean;
  /** The landing style: thick brand border on a light tint. */
  featured?: boolean;
};

const QuickPickupRequestForm = ({
  bare = false,
  featured = false,
}: QuickPickupRequestFormProps) => {
  const {
    pickupRequest: { quickForm: content },
    countryCallingCode,
  } = useDictionary();
  const { execute: createQuickRequest, loading: submitting } =
    useCreateQuickPickupRequest();

  const [formData, setFormData] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [receipt, setReceipt] = useState<{
    reference: string;
    phone: string;
  } | null>(null);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError('');

    const phoneError = validatePhoneNumber(
      formData.phone_dial_code,
      formData.phone_local,
      {
        messages: {
          required: content.errorPhoneRequired,
          invalid: content.errorPhoneInvalid,
        },
      },
    );
    if (phoneError) {
      setErrors({ phone_local: phoneError });
      return;
    }

    try {
      const result = await createQuickRequest({
        request_type: formData.request_type,
        phone_number: joinPhoneNumber(
          formData.phone_dial_code,
          formData.phone_local.trim(),
        ),
      });
      setReceipt({
        reference: result.id,
        phone: joinPhoneNumber(
          formData.phone_dial_code,
          formData.phone_local.trim(),
        ),
      });
      setErrors({});
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : content.errorMessage);
    }
  };

  if (receipt)
    return (
      <PickupRequestConfirmation
        kind="callback"
        receipt={receipt}
        onAnother={() => {
          setFormData(INITIAL_STATE);
          setErrors({});
          setApiError('');
          setReceipt(null);
        }}
      />
    );

  const card = (
    <FadeIn>
      <div
        className={
          featured
            ? 'rounded-[1.75rem] border-[6px] border-brand-300 bg-brand-50/70 p-6 md:p-8'
            : 'rounded-3xl border border-slate-200 p-6 shadow-sm md:p-8'
        }
      >
        <h2 className="text-xl font-bold text-neutral-950">
          {content.heading}
        </h2>
        <p className="mt-2 text-sm text-slate-500">{content.subheading}</p>

        <ValidatedForm
          onSubmit={handleSubmit}
          validationMode="external"
          fieldErrors={errors}
          errorSummaryLabel={content.errorSummary}
          noValidate
          className="mt-6"
        >
          <div className="inline-flex w-full rounded-full border border-slate-200 bg-slate-50 p-1">
            {(Object.keys(REQUEST_TYPE_ICONS) as PickupRequestType[]).map(
              (type) => {
                const Icon = REQUEST_TYPE_ICONS[type];
                const active = type === formData.request_type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateField('request_type', type)}
                    aria-pressed={active}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-white text-brand-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Icon size={16} />
                    {type === 'individual'
                      ? content.individual
                      : content.business}
                  </button>
                );
              },
            )}
          </div>

          <div className="mt-4">
            <PhoneInputField
              label={content.phone}
              dialCodeLabel={countryCallingCode}
              dialCodeField="phone_dial_code"
              numberField="phone_local"
              placeholder={content.phonePlaceholder}
              formData={formData}
              errors={errors}
              updateFormData={updateField}
              disabled={submitting}
            />
          </div>

          {apiError && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {apiError}
            </p>
          )}

          <div className="mt-6">
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? content.submittingButton : content.submitButton}
            </Button>
          </div>
        </ValidatedForm>
      </div>
    </FadeIn>
  );

  if (bare) return card;

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-md px-5 md:px-8">{card}</div>
    </section>
  );
};

export { QuickPickupRequestForm };
