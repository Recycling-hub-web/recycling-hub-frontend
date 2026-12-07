import { apiFetch } from '../../../../lib/api';
import type {
  BlogContentType,
  BlogFaq,
  BlogLanguage,
  BlogPost,
  BlogStatus,
} from '../types';

type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

type ListBlogPostsParams = {
  page?: number;
  status?: BlogStatus;
  /** DRF's SearchFilter — matches title/excerpt/content
   * (BlogPostViewSet.search_fields). */
  search?: string;
  /** Override the server's default page size (12) — for option pickers
   * (e.g. usePostOptions' Related Posts picker) that need the full set
   * in one request rather than the real paginated table's page-at-a-time
   * flow. Backed by apps.core.pagination.DefaultPagination, capped at
   * 200 server-side. */
  page_size?: number;
};

const listBlogPosts = ({
  page = 1,
  status,
  search,
  page_size,
}: ListBlogPostsParams = {}): Promise<Paginated<BlogPost>> => {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  if (page_size) params.set('page_size', String(page_size));
  return apiFetch(`/blogs/?${params.toString()}`);
};

const getBlogPost = (id: string): Promise<BlogPost> =>
  apiFetch(`/blogs/${id}/`);

type BlogPostPayload = Partial<{
  title: string;
  /** '' = made from the title on the server. */
  slug: string;
  language: BlogLanguage;
  content: string;
  excerpt: string;
  // '' clears it — the serializer field (StorageFileField, a CharField
  // subclass) is `allow_blank=True` but not `allow_null=True`, so `null`
  // is rejected with "This field may not be null." Confirmed live.
  cover_image: string;
  cover_image_alt: string;
  content_type: BlogContentType;
  faqs: BlogFaq[];
  status: BlogStatus;
  is_featured: boolean;
  meta_title: string;
  meta_description: string;
  no_index: boolean;
}>;

const createBlogPost = (payload: BlogPostPayload): Promise<BlogPost> =>
  apiFetch('/blogs/', { method: 'POST', json: payload });

const updateBlogPost = (
  id: string,
  payload: BlogPostPayload,
): Promise<BlogPost> =>
  apiFetch(`/blogs/${id}/`, { method: 'PATCH', json: payload });

// Soft delete on the backend (BlogPostViewSet.perform_destroy sets
// status=archived, same spirit as Categories' is_active soft-delete) —
// no hard-delete endpoint.
const deleteBlogPost = (id: string): Promise<void> =>
  apiFetch(`/blogs/${id}/`, { method: 'DELETE' });

export {
  createBlogPost,
  deleteBlogPost,
  getBlogPost,
  listBlogPosts,
  updateBlogPost,
};
export type { BlogPostPayload, ListBlogPostsParams, Paginated };
