'use client';

import Link from 'next/link';
import { LuArrowRight, LuNewspaper, LuStar } from 'react-icons/lu';

import { useDictionary } from '../../../../hooks/useDictionary';
import { AppDate } from '../../../ui/date/AppDate';
import type { BlogPost } from '../types';

type PublicBlogCardProps = {
  post: BlogPost;
  /** h2 on the blog list; h3 under a post's own "More articles" h2. */
  headingLevel?: 'h2' | 'h3';
};

/** One post as a card — used by the blog list and under each post. */
const PublicBlogCard = ({ post, headingLevel = 'h2' }: PublicBlogCardProps) => {
  const { blog } = useDictionary();
  const Heading = headingLevel;

  return (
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
        <Heading className="mt-2 line-clamp-3 font-montserrat text-base font-extrabold text-neutral-950">
          {post.title}
        </Heading>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-500">
          {post.excerpt}
        </p>
        <p className="mt-5 flex items-center gap-1 text-xs font-semibold text-brand-700">
          {blog.readMore} <LuArrowRight className="size-3.5" />
        </p>
      </div>
    </Link>
  );
};

export { PublicBlogCard };
