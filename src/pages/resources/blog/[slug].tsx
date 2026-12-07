import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import type { ReactElement } from 'react';

import { PublicBlogPostView } from '../../../components/features/blogs/components';
import {
  blogPostUrl,
  buildBlogPostJsonLd,
  serializeJsonLd,
} from '../../../components/features/blogs/models/blogStructuredData';
import type { BlogPost } from '../../../components/features/blogs/types';
import { Meta } from '../../../components/layout/Meta';
import { useDictionary } from '../../../hooks/useDictionary';
import { PublicLayout } from '../../../layouts/PublicLayout';
import { serverGet } from '../../../lib/serverApi';
import type { NextPageWithLayout } from '../../../types/next';

type BlogPostPageProps = { post: BlogPost };

/** Everything SEO here is derived from the post: meta title/description
 * fall back to title/excerpt, Open Graph uses the same plus the cover
 * image, canonical is the post's own URL, and "Hide from search engines"
 * means noindex and no structured data. */
const BlogPostPage: NextPageWithLayout<BlogPostPageProps> = ({ post }) => {
  const { blog } = useDictionary();
  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt;
  return (
    <>
      <Meta
        title={`${title} | Recycling Hub`}
        description={description}
        canonical={blogPostUrl(post)}
        noindex={post.no_index}
        openGraph={{
          title,
          description,
          image: post.cover_image?.public_url || undefined,
          type: 'article',
        }}
      />
      {!post.no_index && (
        <Head>
          <script
            key="blog-post-schema"
            id="blog-post-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: serializeJsonLd(
                buildBlogPostJsonLd(post, {
                  home: blog.breadcrumbHome,
                  blog: blog.breadcrumbBlog,
                }),
              ),
            }}
          />
        </Head>
      )}
      <PublicBlogPostView post={post} />
    </>
  );
};

export const getServerSideProps: GetServerSideProps<
  BlogPostPageProps
> = async ({ params }) => {
  const slug = params?.slug;
  if (typeof slug !== 'string') return { notFound: true };
  // Anonymous read: only published posts whose date has passed.
  const post = await serverGet<BlogPost>(`/blogs/${encodeURIComponent(slug)}/`);
  if (!post || post.status !== 'published') return { notFound: true };
  return { props: { post } };
};

BlogPostPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default BlogPostPage;
