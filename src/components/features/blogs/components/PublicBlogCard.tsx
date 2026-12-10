'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LuArrowUpRight, LuNewspaper, LuStar } from 'react-icons/lu';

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

  const [imageFailed, setImageFailed] = useState(false);
  const image = post.cover_image?.public_url;

  return (
    <Link
      href={`/resources/blog/${post.slug}`}
      className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-3 transition-colors duration-200 hover:border-brand-600"
    >
      <div className="relative h-48 overflow-hidden rounded-2xl bg-brand-50">
        {image && !imageFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote/presigned URL, not a static asset
          <img
            src={image}
            alt={post.cover_image_alt}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-brand-300">
            <LuNewspaper size={36} aria-hidden />
          </div>
        )}
        {post.is_featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
            <LuStar className="size-3" aria-hidden />
            {blog.featured}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        {post.published_at && (
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">
            <AppDate value={post.published_at} format="long" />
          </p>
        )}
        <Heading className="mt-2 line-clamp-3 font-montserrat text-lg font-bold text-neutral-950">
          {post.title}
        </Heading>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {post.excerpt}
        </p>
        <p className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-700">
          {blog.readMore}
          <span className="flex size-8 items-center justify-center rounded-full bg-brand-600 text-white transition-transform group-hover:rotate-45 motion-reduce:transition-none">
            <LuArrowUpRight className="size-4" aria-hidden />
          </span>
        </p>
      </div>
    </Link>
  );
};

export { PublicBlogCard };
