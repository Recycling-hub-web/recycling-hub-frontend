import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { ApiError } from '../../../../lib/api';
import { useToast } from '../../../ui/toast/ToastContext';
import {
  buildPayload,
  type Draft,
  type FieldName,
  filledFaqs,
  type FormState,
  fromPost,
  INITIAL_STATE,
  slugify,
  type StepId,
  STEPS,
  validateField,
  validateStep,
} from '../models/blogPostFormModel';
import type { BlogFaq, BlogPost, CoverImage } from '../types';
import { useCreateBlogPost } from './useCreateBlogPost';
import { usePostCategories } from './usePostCategories';
import { useUpdateBlogPost } from './useUpdateBlogPost';

type BlogBasePath = '/admin/blogs' | '/staff/blogs' | '/super-admin/blogs';

/** State and behaviour for the blog post step form (New and Edit): step
 * navigation, per-step and on-blur validation, slug-from-title and save.
 * The view only renders what this returns. Pass `post` to edit it. */
const useBlogPostStepForm = (basePath: BlogBasePath, post?: BlogPost) => {
  const { t } = usePortalLocale();
  const router = useRouter();
  const toast = useToast();
  const create = useCreateBlogPost();
  const update = useUpdateBlogPost();
  const categoryOptions = usePostCategories();

  const [formData, setFormData] = useState<FormState>(
    post ? fromPost(post) : INITIAL_STATE,
  );
  const [cover, setCover] = useState<CoverImage>(post?.cover_image ?? null);
  const [faqs, setFaqs] = useState<BlogFaq[]>(post?.faqs ?? []);
  // An existing post keeps its address when the title changes; a new one
  // follows the title until the slug is edited by hand.
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [validationAttempt, setValidationAttempt] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [reached, setReached] = useState(post ? STEPS.length - 1 : 0);
  const [completed, setCompleted] = useState<Set<StepId>>(new Set());

  const step = STEPS[stepIndex]!;
  const isLastStep = stepIndex === STEPS.length - 1;
  const submitting = create.loading || update.loading;
  const draft: Draft = { data: formData, cover, faqs };

  const updateField = (field: string, value: string | boolean) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'title' && !slugEdited) next.slug = slugify(String(value));
      return next;
    });
    if (field === 'slug') setSlugEdited(true);
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const blurField = (field: FieldName) =>
    setErrors((prev) => ({ ...prev, [field]: validateField(field, draft) }));

  const changeCover = (value: CoverImage) => {
    setCover(value);
    setErrors((prev) => ({ ...prev, cover_image: '' }));
  };

  const changeFaqs = (value: BlogFaq[]) => {
    setFaqs(value);
    setErrors((prev) => ({ ...prev, faqs: '' }));
  };

  const checkStep = (id: StepId) => {
    const stepErrors = validateStep(id, draft);
    setErrors((prev) => ({ ...prev, ...stepErrors }));
    return Object.keys(stepErrors).length === 0;
  };

  /** Continue: validate only this step, mark it done, move on. */
  const next = () => {
    if (!checkStep(step.id)) {
      setValidationAttempt((n) => n + 1);
      return;
    }
    setCompleted((prev) => new Set(prev).add(step.id));
    const nextIndex = Math.min(stepIndex + 1, STEPS.length - 1);
    setStepIndex(nextIndex);
    setReached((r) => Math.max(r, nextIndex));
  };

  const back = () => setStepIndex((i) => Math.max(i - 1, 0));

  const goTo = (index: number) => {
    if (index >= 0 && index <= Math.max(reached, stepIndex)) {
      setStepIndex(index);
    }
  };

  /** Edit only: has anything changed since the post was loaded? */
  const hasChanges =
    !post ||
    JSON.stringify(buildPayload(draft)) !==
      JSON.stringify(
        buildPayload({
          data: fromPost(post),
          cover: post.cover_image,
          faqs: post.faqs,
        }),
      );

  const submit = async () => {
    setApiError('');
    // Re-check every step; land on the first one with a problem.
    const firstInvalid = STEPS.findIndex(
      (s) => s.id !== 'review' && !checkStep(s.id),
    );
    if (firstInvalid !== -1) {
      setStepIndex(firstInvalid);
      setValidationAttempt((n) => n + 1);
      toast.error(
        t('Check this step'),
        t('{step} has something to fix.', {
          step: t(STEPS[firstInvalid]!.label),
        }),
      );
      return;
    }

    try {
      const payload = buildPayload(draft);
      const saved = post
        ? await update.execute(post.id, payload)
        : await create.execute(payload);
      toast.success(post ? t('Post updated') : t('Post created'));
      router.push(`${basePath}/${saved.id}`);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : t('Could not save this post.');
      setApiError(message);
      toast.error(t('Could not save this post.'), message);
    }
  };

  return {
    isEdit: Boolean(post),
    step,
    stepIndex,
    isLastStep,
    reached,
    completed,
    formData,
    cover,
    faqs,
    filledFaqs: filledFaqs(faqs),
    errors,
    apiError,
    validationAttempt,
    categoryOptions,
    submitting,
    hasChanges,
    updateField,
    blurField,
    changeCover,
    changeFaqs,
    next,
    back,
    goTo,
    submit,
  };
};

export { useBlogPostStepForm };
export type { BlogBasePath };
