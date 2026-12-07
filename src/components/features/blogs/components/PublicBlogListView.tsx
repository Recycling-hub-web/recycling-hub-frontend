'use client';

import Link from 'next/link';
import { LuNewspaper } from 'react-icons/lu';

import { useDictionary } from '../../../../hooks/useDictionary';
import { EmptyState } from '../../../ui/empty/EmptyState';
import { fillTemplate } from '../../pickups/models/publicPickupRequestModel';
import type { BlogPost } from '../types';
import { PublicBlogCard } from './PublicBlogCard';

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
              <PublicBlogCard post={post} />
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
