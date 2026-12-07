'use client';

import Link from 'next/link';
import { LuArrowRight, LuNewspaper, LuStar } from 'react-icons/lu';

import { useDictionary } from '../../../../hooks/useDictionary';
import { AppDate } from '../../../ui/date/AppDate';
import { EmptyState } from '../../../ui/empty/EmptyState';
import { fillTemplate } from '../../pickups/models/publicPickupRequestModel';
import type { BlogPost } from '../types';

const PAGE_SIZE = 12;

type PublicBlogListViewProps = {
  posts: BlogPost[];
  count: number;
  page: number;
};

const pageLink =
  'rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50';

/** Public blog list — posts come from the page's getServerSideProps, so
 * they're in the HTML (no client-side loading). Pagination is plain
 * links (?page=2), crawlable like the posts. */
const PublicBlogListView = ({
  posts,
  count,
  page,
}: PublicBlogListViewProps) => {
  const { blog } = useDictionary();
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  if (posts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-16 md:px-8">
        <EmptyState
          icon={<LuNewspaper className="size-6" />}
          title={blog.emptyTitle}
          description={blog.emptyDescription}
        />
      </div>
    );
  }

  return (
    <section className="bg-white pb-16 md:pb-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                href={`/resources/blog/${post.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-neutral-50 transition-colors duration-200 hover:border-brand-600 hover:bg-white"
              >
                {post.cover_image?.public_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- remote/presigned URL, not a static asset
                  <img
                    src={post.cover_image.public_url}
                    alt={post.cover_image_alt}
                    loading="lazy"
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-40 w-full items-center justify-center bg-brand-50 text-brand-300">
                    <LuNewspaper size={32} />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-600">
                    {post.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2 py-0.5 text-brand-700">
                        <LuStar className="size-3" aria-hidden />
                        {blog.featured}
                      </span>
                    )}
                    {post.published_at && (
                      <AppDate value={post.published_at} format="long" />
                    )}
                  </p>
                  <h2 className="mt-2 font-montserrat text-base font-extrabold text-neutral-950">
                    {post.title}
                  </h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-500">
                    {post.excerpt}
                  </p>
                  <p className="mt-5 flex items-center gap-1 text-xs font-semibold text-brand-700">
                    {blog.readMore} <LuArrowRight className="size-3.5" />
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {totalPages > 1 && (
          <nav
            className="mt-10 flex items-center justify-center gap-3"
            aria-label={blog.breadcrumbBlog}
          >
            {page > 1 && (
              <Link
                href={`/resources/blog${page > 2 ? `?page=${page - 1}` : ''}`}
                className={pageLink}
              >
                {blog.previous}
              </Link>
            )}
            <span className="text-sm text-slate-600">
              {fillTemplate(blog.pageOf, { page, total: totalPages })}
            </span>
            {page < totalPages && (
              <Link
                href={`/resources/blog?page=${page + 1}`}
                className={pageLink}
              >
                {blog.next}
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
};

export { PublicBlogListView };
