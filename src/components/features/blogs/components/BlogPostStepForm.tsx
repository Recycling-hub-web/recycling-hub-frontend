'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useRef } from 'react';
import { LuArrowLeft, LuNewspaper, LuPencil } from 'react-icons/lu';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { InputField } from '../../../form/fields/InputField';
import { RichTextEditor } from '../../../form/fields/RichTextEditor';
import { SelectField } from '../../../form/fields/SelectField';
import { TextareaField } from '../../../form/fields/TextareaField';
import { SettingToggleInput } from '../../../form/toggle/SettingToggleInput';
import { ValidatedForm } from '../../../form/ValidatedForm';
import { PageContainer } from '../../../layout/PageContainer';
import { AlertBanner } from '../../../ui/AlertBanner';
import { Button } from '../../../ui/buttons/Button';
import { Card } from '../../../ui/card/Card';
import { IconTile } from '../../../ui/card/IconTile';
import { SectionCard } from '../../../ui/card/SectionCard';
import { DescriptionList } from '../../../ui/DescriptionList';
import { StepIndicator } from '../../../ui/navigation/StepIndicator';
import {
  CONTENT_TYPE_LABELS,
  CONTENT_TYPE_OPTIONS,
  LANGUAGE_LABELS,
  LANGUAGE_OPTIONS,
  STATUS_LABELS,
  statusOptions,
} from '../constants';
import {
  type BlogBasePath,
  useBlogPostStepForm,
} from '../hooks/useBlogPostStepForm';
import {
  htmlToText,
  META_DESCRIPTION_TARGET,
  META_TITLE_TARGET,
  STEPS,
} from '../models/blogPostFormModel';
import type { BlogPost } from '../types';
import { BlogFaqFields } from './BlogFaqFields';
import { CoverImageUploader } from './CoverImageUploader';

type BlogPostStepFormProps = {
  basePath: BlogBasePath;
  /** Given → Edit post; omitted → New post. */
  post?: BlogPost;
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** "42 / 60" under an SEO field; amber once past the recommended length. */
const Counter = ({ length, target }: { length: number; target: number }) => (
  <p
    className={`-mt-3 mb-4 text-end text-xs ${
      length > target ? 'font-medium text-amber-700' : 'text-slate-500'
    }`}
    aria-live="polite"
  >
    {length} / {target}
  </p>
);

const formatDate = (value: string) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' });
};

/** The blog post editor — New and Edit — as a step form:
 * basics → content → publishing & SEO → review. Same /blogs/ endpoint
 * and serializer; state and rules live in useBlogPostStepForm and its
 * model. Canonical URL, Open Graph and structured data are derived on
 * the public page, so there are no fields for them here. */
const BlogPostStepForm = ({ basePath, post }: BlogPostStepFormProps) => {
  const { t } = usePortalLocale();
  const form = useBlogPostStepForm(basePath, post);
  const {
    step,
    stepIndex,
    isLastStep,
    formData,
    errors,
    submitting,
    updateField,
    blurField,
  } = form;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepTopRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
    headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  // After a failed Continue/Save: focus the first field with an error.
  const errorsRef = useRef(errors);
  errorsRef.current = errors;
  useEffect(() => {
    const firstInvalid = Object.keys(errorsRef.current).find(
      (key) => errorsRef.current[key],
    );
    if (!firstInvalid) return undefined;
    const frame = requestAnimationFrame(() => {
      const wrapper = document.querySelector<HTMLElement>(
        `[data-field="${firstInvalid}"]`,
      );
      wrapper
        ?.querySelector<HTMLElement>('input, select, textarea')
        ?.focus({ preventScroll: true });
      wrapper?.scrollIntoView({ block: 'center', behavior: 'auto' });
    });
    return () => cancelAnimationFrame(frame);
  }, [form.validationAttempt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLastStep) form.submit();
    else form.next();
  };

  const field = {
    formData,
    errors,
    updateFormData: updateField,
    disabled: submitting,
  };
  const toggle = { formData, updateFormData: updateField };

  const editButton = (index: number) => (
    <Button variant="secondary" size="sm" onClick={() => form.goTo(index)}>
      <LuPencil className="me-1.5 size-3.5" aria-hidden />
      {t('Edit')}
      <span className="sr-only"> {t(STEPS[index]!.label).toLowerCase()}</span>
    </Button>
  );

  const categoryLabel =
    form.categoryOptions.find((opt) => opt.value === formData.category)
      ?.label ?? '';
  const backHref = post ? `${basePath}/${post.id}` : basePath;
  const yesNo = (value: boolean) => (value ? t('Yes') : t('No'));

  return (
    <PageContainer variant="form">
      <Link
        href={backHref}
        className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700 lg:mb-4 lg:min-h-0"
      >
        <LuArrowLeft className="size-4" />
        {post ? t('Back to post') : t('Back to blog posts')}
      </Link>

      <Card className="overflow-visible">
        <header className="flex items-start gap-3 border-b border-slate-100 p-5">
          <IconTile icon={<LuNewspaper />} size="sm" />
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-neutral-950">
              {post ? t('Edit post') : t('New post')}
            </h1>
            <p className="mt-1 truncate text-sm text-slate-500">
              {post ? (
                post.title
              ) : (
                <>
                  {t('Fields marked')} <span className="text-red-600">*</span>{' '}
                  {t(
                    'are required. You can review everything before you save.',
                  )}
                </>
              )}
            </p>
          </div>
        </header>

        <div ref={stepTopRef} className="border-b border-slate-100 px-5 py-3">
          <StepIndicator
            label={t('Blog post steps')}
            steps={STEPS.map((item) => ({ ...item, label: t(item.label) }))}
            current={stepIndex}
            completed={form.completed}
            reached={form.reached}
            onStepClick={form.goTo}
          />
        </div>

        <ValidatedForm
          onSubmit={handleSubmit}
          validationMode="external"
          fieldErrors={errors}
          noValidate
        >
          <div
            key={step.id}
            className="p-5 motion-safe:animate-page-enter"
            data-step={step.id}
          >
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-base font-semibold text-neutral-950 focus:outline-none"
            >
              {t(step.label)}
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              {t(step.description)}
            </p>

            {step.id === 'basics' && (
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <InputField
                    label={t('Title')}
                    field="title"
                    placeholder={t('e.g. How to recycle an old laptop safely')}
                    onBlur={() => blurField('title')}
                    {...field}
                  />
                </div>
                <div className="sm:col-span-2">
                  <InputField
                    label={t('Slug')}
                    field="slug"
                    required={false}
                    placeholder={t('Made from the title')}
                    onBlur={() => blurField('slug')}
                    {...field}
                  />
                  <p className="-mt-3 mb-4 break-all text-xs text-slate-500">
                    {t('Address')}: /resources/blog/
                    {formData.slug || '…'}
                  </p>
                </div>
                <SelectField
                  label={t('Language')}
                  field="language"
                  options={LANGUAGE_OPTIONS.map((o) => ({
                    ...o,
                    label: t(o.label),
                  }))}
                  {...field}
                />
                <SelectField
                  label={t('Category')}
                  field="category"
                  required={false}
                  options={form.categoryOptions}
                  {...field}
                />
                <SelectField
                  label={t('Content type')}
                  field="content_type"
                  options={CONTENT_TYPE_OPTIONS.map((o) => ({
                    ...o,
                    label: t(o.label),
                  }))}
                  {...field}
                />
              </div>
            )}

            {step.id === 'content' && (
              <div className="grid grid-cols-1 gap-x-4">
                <CoverImageUploader
                  value={form.cover}
                  onChange={(fileKey) =>
                    form.changeCover(
                      fileKey ? { file_key: fileKey, public_url: null } : null,
                    )
                  }
                  required
                  error={errors.cover_image ? t(errors.cover_image) : ''}
                  disabled={submitting}
                />
                <InputField
                  label={t('Cover image alt text')}
                  field="cover_image_alt"
                  placeholder={t(
                    'Describe the image, e.g. A stack of old laptops',
                  )}
                  onBlur={() => blurField('cover_image_alt')}
                  {...field}
                />
                <TextareaField
                  label={t('Excerpt')}
                  field="excerpt"
                  placeholder={t(
                    'One or two sentences shown on the blog list and in search.',
                  )}
                  onBlur={() => blurField('excerpt')}
                  {...field}
                />
                <RichTextEditor
                  label={t('Content')}
                  field="content"
                  required
                  formData={formData}
                  errors={errors}
                  updateFormData={updateField}
                  onBlur={() => blurField('content')}
                />
                <BlogFaqFields
                  value={form.faqs}
                  onChange={form.changeFaqs}
                  error={errors.faqs}
                  disabled={submitting}
                />
              </div>
            )}

            {step.id === 'publishing' && (
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <SelectField
                  label={t('Status')}
                  field="status"
                  options={statusOptions(post?.status).map((o) => ({
                    ...o,
                    label: t(o.label),
                  }))}
                  {...field}
                />
                <div>
                  <InputField
                    label={t('Publish date')}
                    field="published_at"
                    type="datetime-local"
                    required={false}
                    onBlur={() => blurField('published_at')}
                    {...field}
                  />
                  <p className="-mt-3 mb-4 text-xs text-slate-500">
                    {t(
                      'Leave empty to use the moment it is published. A future date keeps it hidden until then.',
                    )}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <SettingToggleInput
                    label={t('Featured')}
                    field="is_featured"
                    {...toggle}
                    enabledText={t('Featured')}
                    disabledText={t('Not featured')}
                    enabledDescription={t('Shown first on the blog')}
                    disabledDescription={t('Click to feature this post')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <InputField
                    label={t('Meta title')}
                    field="meta_title"
                    required={false}
                    placeholder={t('Uses the title when empty')}
                    onBlur={() => blurField('meta_title')}
                    {...field}
                  />
                  <Counter
                    length={formData.meta_title.length}
                    target={META_TITLE_TARGET}
                  />
                </div>
                <div className="sm:col-span-2">
                  <TextareaField
                    label={t('Meta description')}
                    field="meta_description"
                    required={false}
                    placeholder={t('Uses the excerpt when empty')}
                    onBlur={() => blurField('meta_description')}
                    {...field}
                  />
                  <Counter
                    length={formData.meta_description.length}
                    target={META_DESCRIPTION_TARGET}
                  />
                </div>
                <div className="sm:col-span-2">
                  <SettingToggleInput
                    label={t('Hide from search engines')}
                    field="no_index"
                    {...toggle}
                    enabledText={t('Hidden')}
                    disabledText={t('Visible to search engines')}
                    enabledDescription={t(
                      'Not indexed and left out of the sitemap',
                    )}
                    disabledDescription={t('Search engines may list this post')}
                  />
                </div>
              </div>
            )}

            {step.id === 'review' && (
              <div className="space-y-4">
                <AlertBanner message={form.apiError} />
                <SectionCard title={t('Basics')} action={editButton(0)}>
                  <DescriptionList
                    items={[
                      { label: t('Title'), value: formData.title },
                      {
                        label: t('Slug'),
                        value: formData.slug
                          ? `/resources/blog/${formData.slug}`
                          : t('Made from the title'),
                      },
                      {
                        label: t('Language'),
                        value: t(LANGUAGE_LABELS[formData.language]),
                      },
                      { label: t('Category'), value: categoryLabel },
                      {
                        label: t('Content type'),
                        value: t(CONTENT_TYPE_LABELS[formData.content_type]),
                      },
                    ]}
                  />
                </SectionCard>
                <SectionCard title={t('Content')} action={editButton(1)}>
                  <DescriptionList
                    items={[
                      {
                        label: t('Cover image'),
                        value: form.cover?.file_key ?? '',
                      },
                      {
                        label: t('Cover image alt text'),
                        value: formData.cover_image_alt,
                      },
                      { label: t('Excerpt'), value: formData.excerpt },
                      {
                        label: t('Content'),
                        value: htmlToText(formData.content)
                          ? t('{count} words', {
                              count: htmlToText(formData.content).split(' ')
                                .length,
                            })
                          : '',
                      },
                      {
                        label: t('FAQ'),
                        value: form.filledFaqs.length
                          ? t('{count} questions', {
                              count: form.filledFaqs.length,
                            })
                          : t('None'),
                      },
                    ]}
                  />
                </SectionCard>
                <SectionCard
                  title={t('Publishing & SEO')}
                  action={editButton(2)}
                >
                  <DescriptionList
                    items={[
                      {
                        label: t('Status'),
                        value: t(STATUS_LABELS[formData.status]),
                      },
                      {
                        label: t('Publish date'),
                        value:
                          formatDate(formData.published_at) ||
                          t('When published'),
                      },
                      {
                        label: t('Featured'),
                        value: yesNo(formData.is_featured),
                      },
                      {
                        label: t('Meta title'),
                        value: formData.meta_title || formData.title,
                      },
                      {
                        label: t('Meta description'),
                        value: formData.meta_description || formData.excerpt,
                      },
                      {
                        label: t('Hide from search engines'),
                        value: yesNo(formData.no_index),
                      },
                    ]}
                  />
                </SectionCard>
              </div>
            )}
          </div>

          <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-slate-100 bg-white/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
            <p className="text-sm text-slate-500" aria-live="polite">
              <span className="font-semibold text-neutral-950">
                {t('Step {step} of {total}', {
                  step: stepIndex + 1,
                  total: STEPS.length,
                })}
              </span>
              <span className="hidden sm:inline">
                {' '}
                · {t('{count} done', { count: form.completed.size })}
              </span>
            </p>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {stepIndex === 0 ? (
                <Button
                  href={backHref}
                  variant="secondary"
                  className="flex-1 sm:flex-none"
                >
                  {t('Cancel')}
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={form.back}
                  disabled={submitting}
                  className="flex-1 sm:flex-none"
                >
                  {t('Back')}
                </Button>
              )}
              <Button
                type="submit"
                disabled={submitting || (isLastStep && !form.hasChanges)}
                className="flex-1 sm:flex-none"
              >
                {isLastStep && submitting && t('Saving…')}
                {isLastStep &&
                  !submitting &&
                  (post ? t('Save changes') : t('Create post'))}
                {!isLastStep && t('Continue')}
              </Button>
            </div>
          </div>
        </ValidatedForm>
      </Card>
    </PageContainer>
  );
};

export { BlogPostStepForm };
