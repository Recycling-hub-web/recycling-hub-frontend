'use client';

import { type FormEvent, type ReactNode, useState } from 'react';
import { FaLinkedinIn, FaTiktok } from 'react-icons/fa6';
import {
  LuFacebook,
  LuInstagram,
  LuMail,
  LuMessageCircle,
} from 'react-icons/lu';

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
import { PublicButton } from '../../../ui/buttons/PublicButton';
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

/** Merges what used to be two separate sections (the submission form and
 * the "how to reach us" cards) into the one two-column card this page's
 * design calls for — light form on the left, a brand-green (bg-brand-700,
 * not a dark/neutral fill) contact-methods + socials panel on the right.
 * Posts straight to the real ContactMessage endpoint (skipAuth,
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

  const CONTACT_CARDS = [
    {
      icon: <LuMessageCircle className="size-5" />,
      label: content.sidePanel.whatsappLabel,
      value: BRAND.phone,
      href: BRAND.whatsapp,
    },
    {
      icon: <LuMail className="size-5" />,
      label: content.sidePanel.emailLabel,
      value: BRAND.email,
      href: `mailto:${BRAND.email}`,
    },
  ];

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
          <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm md:grid md:grid-cols-5">
            {/* Left — the form */}
            <div className="p-6 md:col-span-3 md:p-10">
              <h2 className="text-2xl font-bold text-neutral-950 sm:text-3xl">
                {content.heading}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {content.subheading}
              </p>

              <ValidatedForm
                onSubmit={handleSubmit}
                noValidate
                className="mt-6"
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
                  <p className="mt-4 text-sm text-red-500">{apiError}</p>
                )}

                <div className="mt-6 flex justify-end">
                  <PublicButton
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto"
                  >
                    {submitting
                      ? content.submittingButton
                      : content.submitButton}
                  </PublicButton>
                </div>
              </ValidatedForm>
            </div>

            {/* Right — how to reach us, brand-green panel. Outer div is
             * the actual grid item (md:col-span-2) and just supplies the
             * gutter; the green box is the inner div so it reads as an
             * inset card, not a fill flush against the outer card's
             * edge. */}
            <div className="p-4 md:col-span-2 md:p-6">
              <div className="flex h-full flex-col justify-between gap-6 rounded-2xl bg-brand-700 p-6 text-white md:p-8">
                <div>
                  <h3 className="text-lg font-bold">
                    {content.sidePanel.heading}
                  </h3>

                  <div className="mt-6 flex flex-col gap-3">
                    {CONTACT_CARDS.map((card) => (
                      <a
                        key={card.label}
                        href={card.href}
                        target={
                          card.href.startsWith('http') ? '_blank' : undefined
                        }
                        rel={
                          card.href.startsWith('http')
                            ? 'noopener noreferrer'
                            : undefined
                        }
                        className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 transition hover:bg-white/15"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                          {card.icon}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-white/70">
                            {card.label}
                          </span>
                          <span className="block truncate text-sm font-medium">
                            {card.value}
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
                    {content.sidePanel.connectHeading}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {SOCIALS.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {social.icon}
                        <span>{social.label}</span>
                      </a>
                    ))}
                  </div>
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
