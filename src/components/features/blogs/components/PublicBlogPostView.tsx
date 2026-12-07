'use client';

import Link from 'next/link';
import { LuArrowLeft, LuArrowRight, LuClock } from 'react-icons/lu';

import { useDictionary } from '../../../../hooks/useDictionary';
import { Button } from '../../../ui/buttons/Button';
import { AppDate } from '../../../ui/date/AppDate';
import { fillTemplate } from '../../pickups/models/publicPickupRequestModel';
import type { BlogPost } from '../types';
import { PublicBlogCard } from './PublicBlogCard';

type PublicBlogPostViewProps = {
  post: BlogPost;
  /** Other published posts, shown as cards under the post. */
  morePosts?: BlogPost[];
};

/** Renders the anonymous API response fetched by the page on the server:
 * the post, its FAQs (when it has any) and the pickup / quote buttons
 * every post ends with. */
const PublicBlogPostView = ({
  post,
  morePosts = [],
}: PublicBlogPostViewProps) => {
  const { blog } = useDictionary();

  return (
    // pt-[calc(70px+2.5rem)] clears the Navbar's fixed positioning — same
    // value ReusableHero uses, since this page has no hero of its own to
    // do that automatically.
    <article className="bg-white pb-16 pt-[calc(70px+2.5rem)] md:pb-20 md:pt-[calc(80px+3.5rem)]">
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <Link
          href="/resources/blog"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <LuArrowLeft className="size-4" />
          {blog.back}
        </Link>

        <header>
          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-brand-700">
            {blog.contentTypes[post.content_type]}
          </p>
          <h1 className="mt-2 font-montserrat text-3xl font-extrabold tracking-[-0.02em] text-neutral-950 md:text-4xl">
            {post.title}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
            {post.published_at && (
              <AppDate value={post.published_at} format="long" />
            )}
            {post.reading_time > 0 && (
              <span className="inline-flex items-center gap-1">
                <LuClock className="size-3.5" aria-hidden />
                {fillTemplate(blog.minRead, { count: post.reading_time })}
              </span>
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {blog.lastUpdated}:{' '}
            <AppDate value={post.updated_at} format="long" />
          </p>
        </header>

        {post.cover_image?.public_url && (
          // eslint-disable-next-line @next/next/no-img-element -- remote/presigned URL, not a static asset
          <img
            src={post.cover_image.public_url}
            alt={post.cover_image_alt}
            className="mt-8 h-64 w-full rounded-2xl object-cover md:h-96"
          />
        )}

        {/* Sanitised on save by the API (apps.blogs.content), so it's
            rendered as HTML here. */}
        <div
          className="rich-text mt-8 text-base"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.faqs.length > 0 && (
          <section className="mt-12" aria-labelledby="post-faq">
            <h2
              id="post-faq"
              className="font-montserrat text-2xl font-extrabold text-neutral-950"
            >
              {blog.faqHeading}
            </h2>
            <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {post.faqs.map((faq) => (
                <details key={faq.question} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold text-neutral-950 marker:hidden">
                    {faq.question}
                  </summary>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        <aside className="mt-12 rounded-3xl border border-brand-100 bg-brand-50/60 p-6 md:p-8">
          <h2 className="font-montserrat text-xl font-extrabold text-neutral-950">
            {blog.cta.heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {blog.cta.body}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button href="/request-pickup">{blog.cta.pickup}</Button>
            <Button href="/request-quote" variant="secondary">
              {blog.cta.quote}
            </Button>
          </div>
        </aside>
      </div>

      {morePosts.length > 0 && (
        <section
          className="mx-auto mt-16 max-w-6xl px-5 md:px-8"
          aria-labelledby="more-posts"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="more-posts"
              className="font-montserrat text-2xl font-extrabold text-neutral-950"
            >
              {blog.moreHeading}
            </h2>
            <Link
              href="/resources/blog"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              {blog.viewAll} <LuArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {morePosts.map((more) => (
              <li key={more.id}>
                <PublicBlogCard post={more} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
};

export { PublicBlogPostView };
