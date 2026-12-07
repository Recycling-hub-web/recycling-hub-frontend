'use client';

import { LuPlus, LuTrash2 } from 'react-icons/lu';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { Button } from '../../../ui/buttons/Button';
import { LIMITS } from '../models/blogPostFormModel';
import type { BlogFaq } from '../types';

type BlogFaqFieldsProps = {
  value: BlogFaq[];
  onChange: (value: BlogFaq[]) => void;
  error?: string;
  disabled?: boolean;
};

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-50';

/** Optional list of question + answer pairs, shown at the end of the
 * public post and as FAQPage structured data. */
const BlogFaqFields = ({
  value,
  onChange,
  error,
  disabled = false,
}: BlogFaqFieldsProps) => {
  const { t } = usePortalLocale();

  const change = (index: number, key: keyof BlogFaq, text: string) =>
    onChange(
      value.map((faq, i) => (i === index ? { ...faq, [key]: text } : faq)),
    );

  return (
    <fieldset className="mb-4" data-field="faqs">
      <legend className="text-sm font-medium text-slate-900">
        {t('FAQ')}{' '}
        <span className="font-normal text-slate-500">({t('optional')})</span>
      </legend>
      <p className="mt-1 text-xs text-slate-500">
        {t('Shown at the end of the post and to search engines.')}
      </p>

      <ol className="mt-3 space-y-3">
        {value.map((faq, index) => (
          // eslint-disable-next-line react/no-array-index-key -- rows have no id; order is the identity
          <li key={index} className="rounded-xl border border-slate-200 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {t('Question {number}', { number: index + 1 })}
              </span>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                disabled={disabled}
                className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <LuTrash2 className="size-3.5" aria-hidden />
                {t('Remove')}
                <span className="sr-only">
                  {' '}
                  {t('question {number}', { number: index + 1 })}
                </span>
              </button>
            </div>
            <label className="mt-2 block text-xs text-slate-600">
              {t('Question')}
              <input
                type="text"
                value={faq.question}
                maxLength={LIMITS.faq_question}
                onChange={(e) => change(index, 'question', e.target.value)}
                disabled={disabled}
                className={`mt-1 ${inputClass}`}
              />
            </label>
            <label className="mt-2 block text-xs text-slate-600">
              {t('Answer')}
              <textarea
                value={faq.answer}
                rows={3}
                maxLength={LIMITS.faq_answer}
                onChange={(e) => change(index, 'answer', e.target.value)}
                disabled={disabled}
                className={`mt-1 ${inputClass}`}
              />
            </label>
          </li>
        ))}
      </ol>

      {error && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {t(error)}
        </p>
      )}

      {value.length < 20 && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-3"
          disabled={disabled}
          onClick={() => onChange([...value, { question: '', answer: '' }])}
        >
          <LuPlus className="me-1.5 size-3.5" aria-hidden />
          {t('Add question')}
        </Button>
      )}
    </fieldset>
  );
};

export { BlogFaqFields };
