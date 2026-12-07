import type { BadgeVariant } from '../../ui/badges/variants';
import type { BlogContentType, BlogLanguage, BlogStatus } from './types';

// Blog posts are categorized against the same generic Category model as
// Material Categories, just a different module — see
// apps.blogs.models.BlogPost.category's `limit_choices_to`. Migration
// blogs/0003 creates the four the editor offers: Home recycling,
// Business & compliance, Data security, Company news.
const CATEGORY_MODULE = 'posts' as const;

// SelectField always renders its own disabled `<option value="">Select
// ...</option>` ahead of whatever options are passed in — an actual
// "none" choice can't use value: '' too, or the disabled placeholder
// wins the display (see recycling-hub-categories-module memory). Same
// sentinel pattern reused for every optional single-select below.
const NONE_CATEGORY = 'none' as const;

const STATUS_LABELS: Record<BlogStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
};

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...(Object.keys(STATUS_LABELS) as BlogStatus[]).map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
  })),
];

const STATUS_BADGE_VARIANT: Record<BlogStatus, BadgeVariant> = {
  draft: 'neutral',
  published: 'success',
  archived: 'danger',
};

/** The editor offers Draft / Published. An archived post being edited
 * also gets Archived, so saving doesn't silently change it. */
const statusOptions = (current?: BlogStatus) =>
  (
    [
      'draft',
      'published',
      ...(current === 'archived' ? ['archived'] : []),
    ] as BlogStatus[]
  ).map((status) => ({ value: status, label: STATUS_LABELS[status] }));

const CONTENT_TYPE_LABELS: Record<BlogContentType, string> = {
  guide: 'Guide',
  how_to: 'How-to',
  news: 'News',
  case_study: 'Case study',
};

const CONTENT_TYPE_OPTIONS = (
  Object.keys(CONTENT_TYPE_LABELS) as BlogContentType[]
).map((value) => ({ value, label: CONTENT_TYPE_LABELS[value] }));

const LANGUAGE_LABELS: Record<BlogLanguage, string> = {
  en: 'English',
  bm: 'Bahasa Malaysia',
};

const LANGUAGE_OPTIONS = (Object.keys(LANGUAGE_LABELS) as BlogLanguage[]).map(
  (value) => ({ value, label: LANGUAGE_LABELS[value] }),
);

export {
  CATEGORY_MODULE,
  CONTENT_TYPE_LABELS,
  CONTENT_TYPE_OPTIONS,
  LANGUAGE_LABELS,
  LANGUAGE_OPTIONS,
  NONE_CATEGORY,
  STATUS_BADGE_VARIANT,
  STATUS_FILTER_OPTIONS,
  STATUS_LABELS,
  statusOptions,
};
