'use client';

import Link from 'next/link';
import { LuArrowLeft, LuArrowRight, LuClock } from 'react-icons/lu';

import { useDictionary } from '../../../../hooks/useDictionary';
import { ArrowPillLink } from '../../../ui/buttons/ArrowPillLink';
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
    <article className="bg-white pb-16 md:pb-20">
      {/* Deep-green banner the navbar's white tab notches into. */}
      <header className="px-2 pt-2 md:px-3 md:pt-3">
        <div className="rounded-[2rem] bg-brand-900 px-5 pb-12 pt-[calc(78px+2.5rem)] md:px-8 md:pb-16 md:pt-[calc(92px+3.5rem)]">
          <div className="mx-auto max-w-3xl">
            <Link
              href="/resources/blog"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-4 text-sm font-medium text-white/80 hover:text-white"
            >
              <LuArrowLeft className="size-4" />
              {blog.back}
            </Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-brand-200">
              {blog.contentTypes[post.content_type]}
            </p>
            <h1 className="mt-2 font-montserrat text-3xl font-extrabold tracking-[-0.02em] text-white md:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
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
            <p className="mt-1 text-xs text-white/65">
              {blog.lastUpdated}:{' '}
              <AppDate value={post.updated_at} format="long" />
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5 pt-4 md:px-8">
        {post.cover_image?.public_url && (
          // eslint-disable-next-line @next/next/no-img-element -- remote/presigned URL, not a static asset
          <img
            src={post.cover_image.public_url}
            alt={post.cover_image_alt}
            className="mt-8 h-64 w-full rounded-3xl object-cover md:h-96"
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

        <aside className="mt-12 rounded-[2rem] bg-brand-600 p-6 text-white md:p-8">
          <h2 className="font-montserrat text-xl font-bold md:text-2xl">
            {blog.cta.heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/90">
            {blog.cta.body}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ArrowPillLink href="/request-pickup" tone="light">
              {blog.cta.pickup}
            </ArrowPillLink>
            <ArrowPillLink href="/request-quote" tone="dark">
              {blog.cta.quote}
            </ArrowPillLink>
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
