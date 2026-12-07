import type { GetServerSideProps } from 'next';
import type { ReactElement } from 'react';

import { PublicBlogListView } from '../../../components/features/blogs/components';
import type { Paginated } from '../../../components/features/blogs/services/blogService';
import type { BlogPost } from '../../../components/features/blogs/types';
import { Meta } from '../../../components/layout/Meta';
import { ReusableHero } from '../../../components/ui/hero';
import { useDictionary } from '../../../hooks/useDictionary';
import { PublicLayout } from '../../../layouts/PublicLayout';
import { serverGet } from '../../../lib/serverApi';
import type { NextPageWithLayout } from '../../../types/next';

type BlogIndexProps = { posts: BlogPost[]; count: number; page: number };

/** Rendered on the server so the posts are in the HTML. The API returns
 * featured posts first, then newest. */
const BlogIndexPage: NextPageWithLayout<BlogIndexProps> = ({
  posts,
  count,
  page,
}) => {
  const { blog } = useDictionary();
  return (
    <>
      <Meta title={blog.meta.title} description={blog.meta.description} />
      <ReusableHero
        eyebrow={blog.hero.eyebrow}
        headline={blog.hero.headline}
        description={blog.hero.description}
      />
      <PublicBlogListView posts={posts} count={count} page={page} />
    </>
  );
};

export const getServerSideProps: GetServerSideProps<BlogIndexProps> = async ({
  query,
}) => {
  const page = Math.max(1, Number.parseInt(String(query.page ?? '1'), 10) || 1);
  const data = await serverGet<Paginated<BlogPost>>(`/blogs/?page=${page}`);
  if (!data)
    return page > 1
      ? { notFound: true }
      : { props: { posts: [], count: 0, page } };
  return { props: { posts: data.results, count: data.count, page } };
};

BlogIndexPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="light">{page}</PublicLayout>
);

export default BlogIndexPage;
