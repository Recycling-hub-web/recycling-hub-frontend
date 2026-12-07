import { validateText } from '../../../form/validation';
import { NONE_CATEGORY } from '../constants';
import type { BlogPostPayload } from '../services/blogService';
import type {
  BlogContentType,
  BlogFaq,
  BlogLanguage,
  BlogPost,
  BlogStatus,
  CoverImage,
} from '../types';

/** The blog post editor as a step form — step ids, form state, the
 * per-field rules and the payload builder. Pure: no React. Used by both
 * New post and Edit post. */

type StepId = 'basics' | 'content' | 'publishing' | 'review';

const STEPS: { id: StepId; label: string; description: string }[] = [
  {
    id: 'basics',
    label: 'Basics',
    description: 'Title, address and what kind of post this is.',
  },
  {
    id: 'content',
    label: 'Content',
    description: 'Cover image, summary, the post itself and any FAQs.',
  },
  {
    id: 'publishing',
    label: 'Publishing & SEO',
    description: 'When it goes live and how it shows in search.',
  },
  {
    id: 'review',
    label: 'Review',
    description: 'Check everything, then save.',
  },
];

type FormState = {
  title: string;
  slug: string;
  language: BlogLanguage;
  category: string;
  content_type: BlogContentType;
  cover_image_alt: string;
  excerpt: string;
  content: string;
  status: BlogStatus;
  /** `datetime-local` value (local time), '' = set when published. */
  published_at: string;
  is_featured: boolean;
  meta_title: string;
  meta_description: string;
  no_index: boolean;
};

type FieldName =
  | 'title'
  | 'slug'
  | 'language'
  | 'content_type'
  | 'cover_image'
  | 'cover_image_alt'
  | 'excerpt'
  | 'content'
  | 'faqs'
  | 'status'
  | 'published_at'
  | 'meta_title'
  | 'meta_description';

const LIMITS = {
  title: 200,
  slug: 220,
  cover_image_alt: 255,
  excerpt: 300,
  meta_title: 70,
  meta_description: 160,
  faq_question: 300,
  faq_answer: 2000,
} as const;

/** Recommended lengths shown by the SEO counters. */
const META_TITLE_TARGET = 60;
const META_DESCRIPTION_TARGET = 160;

const STEP_FIELDS: Record<StepId, FieldName[]> = {
  basics: ['title', 'slug', 'language', 'content_type'],
  content: ['cover_image', 'cover_image_alt', 'excerpt', 'content', 'faqs'],
  publishing: ['status', 'published_at', 'meta_title', 'meta_description'],
  review: [],
};

const INITIAL_STATE: FormState = {
  title: '',
  slug: '',
  language: 'en',
  category: NONE_CATEGORY,
  content_type: 'guide',
  cover_image_alt: '',
  excerpt: '',
  content: '',
  status: 'draft',
  published_at: '',
  is_featured: false,
  meta_title: '',
  meta_description: '',
  no_index: false,
};

/** "Hello, World!" → "hello-world" — same result as Django's slugify for
 * plain Latin text, so the preview matches what the server stores. */
const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.slug);

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO string from the API → `datetime-local` value in local time. */
const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** Form state for an existing post. */
const fromPost = (post: BlogPost): FormState => ({
  title: post.title,
  slug: post.slug,
  language: post.language,
  category: post.category ?? NONE_CATEGORY,
  content_type: post.content_type,
  cover_image_alt: post.cover_image_alt,
  excerpt: post.excerpt,
  content: post.content,
  status: post.status,
  published_at: toLocalInput(post.published_at),
  is_featured: post.is_featured,
  meta_title: post.meta_title,
  meta_description: post.meta_description,
  no_index: post.no_index,
});

/** FAQ rows with both parts blank are ignored. */
const filledFaqs = (faqs: BlogFaq[]) =>
  faqs
    .map((faq) => ({
      question: faq.question.trim(),
      answer: faq.answer.trim(),
    }))
    .filter((faq) => faq.question || faq.answer);

type Draft = {
  data: FormState;
  cover: CoverImage;
  faqs: BlogFaq[];
};

/** Visible text of rich-text HTML — for the required check and word
 * counts. The server sanitises the HTML itself. */
const htmlToText = (html: string) =>
  html
    .replace(/<\/(p|h2|h3|li|blockquote)>|<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const textError = (value: string, required: boolean, max: number) =>
  validateText(value, required, max);

/** One field's error ('' when fine). */
const validateField = (field: FieldName, draft: Draft): string => {
  const { data, cover, faqs } = draft;
  switch (field) {
    case 'title':
      return textError(data.title, true, LIMITS.title);
    case 'slug':
      if (data.slug && slugify(data.slug) !== data.slug)
        return 'Use lowercase letters, numbers and hyphens only.';
      return textError(data.slug, false, LIMITS.slug);
    case 'language':
      return data.language ? '' : 'Choose a language.';
    case 'content_type':
      return data.content_type ? '' : 'Choose a content type.';
    case 'cover_image':
      return cover?.file_key ? '' : 'Add a cover image.';
    case 'cover_image_alt':
      return textError(data.cover_image_alt, true, LIMITS.cover_image_alt);
    case 'excerpt':
      return textError(data.excerpt, true, LIMITS.excerpt);
    case 'content':
      if (!htmlToText(data.content)) return 'This field is required.';
      return data.content.length > 200000 ? 'This post is too long.' : '';
    case 'faqs': {
      const bad = filledFaqs(faqs).some(
        (faq) =>
          !faq.question ||
          !faq.answer ||
          faq.question.length > LIMITS.faq_question ||
          faq.answer.length > LIMITS.faq_answer,
      );
      return bad ? 'Each FAQ needs both a question and an answer.' : '';
    }
    case 'status':
      return data.status ? '' : 'Choose a status.';
    case 'published_at':
      return data.published_at &&
        Number.isNaN(new Date(data.published_at).getTime())
        ? 'Enter a valid date and time.'
        : '';
    case 'meta_title':
      return textError(data.meta_title, false, LIMITS.meta_title);
    case 'meta_description':
      return textError(data.meta_description, false, LIMITS.meta_description);
    default:
      return '';
  }
};

/** Errors for one step's fields, only the failing ones. */
const validateStep = (step: StepId, draft: Draft) => {
  const errors: Partial<Record<FieldName, string>> = {};
  STEP_FIELDS[step].forEach((field) => {
    const message = validateField(field, draft);
    if (message) errors[field] = message;
  });
  return errors;
};

/** The POST/PATCH body. Same endpoint and serializer as before; only
 * the fields the editor still has. A blank slug is made from the title
 * on the server; a blank publish date is set when the post goes live. */
const buildPayload = ({ data, cover, faqs }: Draft): BlogPostPayload => ({
  title: data.title.trim(),
  slug: data.slug.trim(),
  language: data.language,
  category: data.category === NONE_CATEGORY ? null : data.category,
  content_type: data.content_type,
  cover_image: cover?.file_key ?? '',
  cover_image_alt: data.cover_image_alt.trim(),
  excerpt: data.excerpt.trim(),
  content: data.content,
  faqs: filledFaqs(faqs),
  status: data.status,
  published_at: data.published_at
    ? new Date(data.published_at).toISOString()
    : null,
  is_featured: data.is_featured,
  meta_title: data.meta_title.trim(),
  meta_description: data.meta_description.trim(),
  no_index: data.no_index,
});

export {
  buildPayload,
  filledFaqs,
  fromPost,
  htmlToText,
  INITIAL_STATE,
  LIMITS,
  META_DESCRIPTION_TARGET,
  META_TITLE_TARGET,
  slugify,
  STEP_FIELDS,
  STEPS,
  validateField,
  validateStep,
};
export type { Draft, FieldName, FormState, StepId };
