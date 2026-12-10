'use client';

import { type FormEvent, type ReactNode, useState } from 'react';
import { FaLinkedinIn, FaTiktok } from 'react-icons/fa6';
import { LuFacebook, LuInstagram, LuMapPin } from 'react-icons/lu';

import { BRAND } from '../../../../constants/content';
import {
  joinPhoneNumber,
  validatePhoneNumber,
} from '../../../../constants/dialCodes';
import { useDictionary } from '../../../../hooks/useDictionary';
import { ApiError } from '../../../../lib/api';
import { InputField } from '../../../form/fields/InputField';
import { PhoneInputField } from '../../../form/fields/PhoneInputField';
import { TextareaField } from '../../../form/fields/TextareaField';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { BrandFormCard } from '../../../ui/BrandFormCard';
import { Button } from '../../../ui/buttons/Button';
import { FadeIn } from '../../../ui/FadeIn';
import { useToast } from '../../../ui/toast/ToastContext';
import { submitContactMessage } from '../services/contactService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  // Split for PhoneInputField's own dialCodeField/numberField contract —
  // joined back into the single `phone_number` string the backend
  // actually stores only at submit time (see joinPhoneNumber).
  phone_dial_code: string;
  phone_local: string;
  subject: string;
  message: string;
};

const INITIAL_STATE: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone_dial_code: '+60',
  phone_local: '',
  subject: '',
  message: '',
};

/** The contact form (thick brand-green border) beside a map of our
 * location and our social links; WhatsApp/email/hours sit in the
 * ContactInfoCards above. Posts straight to the real ContactMessage endpoint (skipAuth,
 * anonymous), same as before the merge. */
const ContactFormSection = () => {
  const {
    contact: { form: content },
  } = useDictionary();
  const toast = useToast();

  const [formData, setFormData] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Untyped `string` field, not `keyof FormState` — InputField/
  // TextareaField's updateFormData contract is generic across every
  // form they're used in, this feature's form included.
  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  // Validated on submit, not proactively on every keystroke — the submit
  // button stays enabled the whole time (only disabled while the request
  // is actually in flight) and errors surface inline once someone tries
  // to send. See the post-submit navigation rule: create actions never
  // pre-emptively disable on validity.
  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!formData.firstName.trim())
      nextErrors.firstName = content.errorFirstNameRequired;
    if (!formData.lastName.trim())
      nextErrors.lastName = content.errorLastNameRequired;
    if (!EMAIL_PATTERN.test(formData.email))
      nextErrors.email = content.errorEmailInvalid;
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
    if (phoneError) nextErrors.phone_local = phoneError;
    if (!formData.subject.trim())
      nextErrors.subject = content.errorSubjectRequired;
    if (!formData.message.trim())
      nextErrors.message = content.errorMessageRequired;
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError('');
    // On validation error: never navigate away, keep the entered values,
    // show inline field errors — exactly what returning early here does.
    if (!validate()) return;

    setSubmitting(true);
    try {
      await submitContactMessage({
        full_name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        email: formData.email.trim(),
        phone_number: joinPhoneNumber(
          formData.phone_dial_code,
          formData.phone_local.trim(),
        ),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });
      // Create action, likely to be submitted more than once in a row
      // (a visitor sending a second, unrelated question) — stay on the
      // page and reset the form in place rather than navigating or
      // freezing it in a "sent" state. The toast is the confirmation;
      // nothing about staying put implies success on its own.
      setFormData(INITIAL_STATE);
      setErrors({});
      toast.success(content.successMessage);
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : content.errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Use configured company profiles; do not invent platform URLs.
  const SOCIALS: { icon: ReactNode; label: string; href: string }[] = [
    {
      icon: <LuFacebook className="size-5" />,
      label: 'Facebook',
      href: BRAND.social.facebook,
    },
    {
      icon: <LuInstagram className="size-5" />,
      label: 'Instagram',
      href: BRAND.social.instagram,
    },
    {
      icon: <FaTiktok className="size-5" />,
      label: 'TikTok',
      href: BRAND.social.tiktok,
    },
    {
      icon: <FaLinkedinIn className="size-5" />,
      label: 'LinkedIn',
      href: BRAND.social.linkedin,
    },
  ];

  return (
    <section className="bg-white pb-16 md:pb-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <FadeIn>
          <div className="grid items-stretch gap-6 lg:grid-cols-5">
            {/* Left — the form */}
            <BrandFormCard
              title={content.heading}
              description={content.subheading}
              className="lg:col-span-3"
            >
              <ValidatedForm
                onSubmit={handleSubmit}
                validationMode="external"
                fieldErrors={errors}
                errorSummaryLabel={content.errorSummary}
                noValidate
              >
                <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                  <InputField
                    label={content.firstName}
                    field="firstName"
                    placeholder={content.firstNamePlaceholder}
                    formData={formData}
                    errors={errors}
                    updateFormData={updateField}
                    disabled={submitting}
                  />
                  <InputField
                    label={content.lastName}
                    field="lastName"
                    placeholder={content.lastNamePlaceholder}
                    formData={formData}
                    errors={errors}
                    updateFormData={updateField}
                    disabled={submitting}
                  />
                  <InputField
                    label={content.email}
                    field="email"
                    type="email"
                    placeholder={content.emailPlaceholder}
                    formData={formData}
                    errors={errors}
                    updateFormData={updateField}
                    disabled={submitting}
                  />
                  <PhoneInputField
                    label={content.phone}
                    dialCodeField="phone_dial_code"
                    numberField="phone_local"
                    placeholder={content.phonePlaceholder}
                    formData={formData}
                    errors={errors}
                    updateFormData={updateField}
                    disabled={submitting}
                  />
                  <div className="sm:col-span-2">
                    <InputField
                      label={content.subject}
                      field="subject"
                      placeholder={content.subjectPlaceholder}
                      formData={formData}
                      errors={errors}
                      updateFormData={updateField}
                      disabled={submitting}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <TextareaField
                      label={content.message}
                      field="message"
                      placeholder={content.messagePlaceholder}
                      formData={formData}
                      errors={errors}
                      updateFormData={updateField}
                    />
                  </div>
                </div>

                {apiError && (
                  <p role="alert" className="mt-4 text-sm text-red-700">
                    {apiError}
                  </p>
                )}

                <div className="mt-6">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting
                      ? content.submittingButton
                      : content.submitButton}
                  </Button>
                </div>
              </ValidatedForm>
            </BrandFormCard>

            {/* Right — where we are, and our socials */}
            <div className="flex flex-col gap-6 lg:col-span-2">
              <div className="relative min-h-80 flex-1 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
                <iframe
                  title={content.sidePanel.mapTitle}
                  src={BRAND.mapEmbed}
                  className="absolute inset-0 size-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="rounded-3xl bg-brand-900 p-6 text-white md:p-8">
                <h3 className="font-montserrat text-lg font-bold">
                  {content.sidePanel.heading}
                </h3>
                <a
                  href={BRAND.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 text-sm text-white/75 underline-offset-4 hover:text-white hover:underline"
                >
                  <LuMapPin className="size-4" aria-hidden />
                  {BRAND.location} · {content.sidePanel.openMap}
                </a>
                <p className="mt-6 text-sm font-semibold text-white/90">
                  {content.sidePanel.connectHeading}
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {SOCIALS.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm transition hover:bg-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {social.icon}
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export { ContactFormSection };
