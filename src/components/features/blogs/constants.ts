import type { BadgeVariant } from '../../ui/badges/variants';
import type { BlogContentType, BlogLanguage, BlogStatus } from './types';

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
  CONTENT_TYPE_LABELS,
  CONTENT_TYPE_OPTIONS,
  LANGUAGE_LABELS,
  LANGUAGE_OPTIONS,
  STATUS_BADGE_VARIANT,
  STATUS_FILTER_OPTIONS,
  STATUS_LABELS,
  statusOptions,
};
