'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LuArrowLeft,
  LuCalendar,
  LuClock,
  LuExternalLink,
  LuEye,
  LuLanguages,
  LuPencil,
  LuStar,
  LuTag,
  LuTrash2,
} from 'react-icons/lu';

import { ApiError } from '../../../../lib/api';
import { PageContainer } from '../../../layout/PageContainer';
import { StatusBadge } from '../../../ui/badges/StatusBadge';
import type { DropdownItem } from '../../../ui/buttons/ActionsDropdown';
import { ActionsDropdown } from '../../../ui/buttons/ActionsDropdown';
import { Button } from '../../../ui/buttons/Button';
import { Card } from '../../../ui/card/Card';
import { AppDate } from '../../../ui/date/AppDate';
import { InfoRow } from '../../../ui/InfoRow';
import { Loading } from '../../../ui/loading/Loading';
import { ConfirmModal } from '../../../ui/modal/ConfirmModal';
import { PageHeader } from '../../../ui/PageHeader';
import { useToast } from '../../../ui/toast/ToastContext';
import {
  CONTENT_TYPE_LABELS,
  LANGUAGE_LABELS,
  STATUS_BADGE_VARIANT,
  STATUS_LABELS,
} from '../constants';
import { useBlogPost, useDeleteBlogPost } from '../hooks';
import { htmlToText } from '../models/blogPostFormModel';
import { getCategoryName } from '../services/blogService';

type BlogPostDetailsViewProps = {
  postId: string;
  basePath: '/admin/blogs' | '/staff/blogs' | '/super-admin/blogs';
};

const BlogPostDetailsView = ({
  postId,
  basePath,
}: BlogPostDetailsViewProps) => {
  const router = useRouter();
  const toast = useToast();
  const { post, loading, error, refetch } = useBlogPost(postId);
  const { execute: deletePost, loading: deleting } = useDeleteBlogPost();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [categoryName, setCategoryName] = useState<string | null>(null);

  useEffect(() => {
    const categoryId = post?.category;
    if (!categoryId) {
      setCategoryName(null);
      return undefined;
    }
    let cancelled = false;
    getCategoryName(categoryId)
      .then((category) => {
        if (!cancelled) setCategoryName(category.name);
      })
      .catch(() => {
        if (!cancelled) setCategoryName(null);
      });
    return () => {
      cancelled = true;
    };
  }, [post?.category]);

  const handleConfirmDelete = async () => {
    if (!post) return;
    try {
      await deletePost(post.id);
      toast.success('Post archived', `"${post.title}" has been archived.`);
      refetch();
      setConfirmOpen(false);
    } catch (err) {
      toast.error(
        'Could not archive the post',
        err instanceof ApiError ? err.message : undefined,
      );
    }
  };

  if (loading) return <Loading text="Loading post…" />;

  if (error || !post) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error || 'Post not found.'}{' '}
        <button
          type="button"
          onClick={refetch}
          className="font-semibold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  const actionItems: DropdownItem[] = [
    {
      label: 'Edit',
      icon: LuPencil,
      onClick: () => router.push(`${basePath}/${post.id}/edit`),
      color: 'neutral',
    },
    {
      label: 'Archive',
      icon: LuTrash2,
      onClick: () => setConfirmOpen(true),
      color: 'danger',
    },
  ];

  return (
    <PageContainer variant="form">
      <Link
        href={basePath}
        className="mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700 lg:mb-4 lg:min-h-0"
      >
        <LuArrowLeft className="size-4" />
        Back to blog posts
      </Link>

      <PageHeader
        title={post.title}
        subtitle={`/${post.slug}`}
        actions={
          <div className="flex items-center gap-2">
            {post.status === 'published' && (
              <Button href={`/resources/blog/${post.slug}`} variant="secondary">
                <LuExternalLink className="mr-1.5 size-4" />
                View live
              </Button>
            )}
            <ActionsDropdown items={actionItems} />
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <StatusBadge variant={STATUS_BADGE_VARIANT[post.status]}>
          {STATUS_LABELS[post.status]}
        </StatusBadge>
        <StatusBadge variant="info">{post.language.toUpperCase()}</StatusBadge>
        <StatusBadge variant="neutral">
          {CONTENT_TYPE_LABELS[post.content_type]}
        </StatusBadge>
        {post.no_index && (
          <StatusBadge variant="warning">Hidden from search</StatusBadge>
        )}
        {post.is_featured && (
          <StatusBadge variant="success">
            <LuStar className="size-3" /> Featured
          </StatusBadge>
        )}
      </div>

      {post.cover_image?.public_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.cover_image.public_url}
          alt={post.cover_image_alt}
          className="mb-4 h-48 w-full rounded-xl object-cover"
        />
      )}

      <Card className="p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoRow
            icon={<LuTag className="size-4" />}
            label="Category"
            value={categoryName ?? (post.category ? 'Loading…' : 'None')}
          />
          <InfoRow
            icon={<LuCalendar className="size-4" />}
            label="Published"
            value={
              post.published_at ? (
                <AppDate value={post.published_at} format="long" />
              ) : (
                'Not published yet'
              )
            }
          />
          <InfoRow
            icon={<LuEye className="size-4" />}
            label="Views"
            value={post.views_count}
          />
          <InfoRow
            icon={<LuLanguages className="size-4" />}
            label="Language"
            value={LANGUAGE_LABELS[post.language]}
          />
          <InfoRow
            icon={<LuClock className="size-4" />}
            label="Last updated"
            value={<AppDate value={post.updated_at} format="long" />}
          />
          <InfoRow
            icon={<LuClock className="size-4" />}
            label="Reading time"
            value={`${post.reading_time} min`}
          />
        </div>

        <div className="mt-5 border-t border-slate-100 pt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
            {post.excerpt ? 'Excerpt' : 'Content'}
          </p>
          {post.excerpt ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {post.excerpt}
            </p>
          ) : (
            <div
              className="rich-text text-sm"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          )}
        </div>

        {post.faqs.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
              FAQ
            </p>
            <dl className="space-y-3">
              {post.faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="text-sm font-semibold text-slate-800">
                    {faq.question}
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {(post.title_ar || post.content_ar) && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Arabic translation (auto-generated)
            </p>
            {post.title_ar && (
              <p dir="rtl" className="text-sm font-semibold text-slate-800">
                {post.title_ar}
              </p>
            )}
            {post.content_ar && (
              <p
                dir="rtl"
                className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700"
              >
                {htmlToText(post.content_ar)}
              </p>
            )}
          </div>
        )}
      </Card>

      <Card className="mt-4 p-5">
        <p className="mb-3 text-sm font-semibold text-slate-900">SEO</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoRow label="Meta title" value={post.meta_title || post.title} />
          <InfoRow label="Address" value={`/resources/blog/${post.slug}`} />
        </div>
        <p className="mt-3 text-sm text-slate-600">
          {post.meta_description || post.excerpt}
        </p>
        {post.no_index && (
          <p className="mt-3 text-xs font-medium text-amber-600">
            Hidden from search engines (noindex, not in the sitemap)
          </p>
        )}
      </Card>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Archive post"
        message={`This archives "${post.title}" — it stays visible here as Archived and can be republished later, but it's removed from the public blog.`}
        confirmText="Archive"
        confirmVariant="danger"
        loading={deleting}
      />
    </PageContainer>
  );
};

export { BlogPostDetailsView };
