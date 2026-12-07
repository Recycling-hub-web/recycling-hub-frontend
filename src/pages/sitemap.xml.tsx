import type { GetServerSideProps } from 'next';

import { blogPostUrl } from '../components/features/blogs/models/blogStructuredData';
import type { Paginated } from '../components/features/blogs/services/blogService';
import type { BlogPost } from '../components/features/blogs/types';
import { BRAND, RESOURCES, SERVICES, SOLUTIONS } from '../constants/content';
import { serverGet } from '../lib/serverApi';

/** /sitemap.xml — every public page in English and Bahasa Malaysia,
 * plus published blog posts (each at its own-language URL). Posts set
 * to "Hide from search engines" are left out. */

const SITE_URL = `https://${BRAND.website}`;

const STATIC_PATHS = [
  '/',
  '/about',
  '/services',
  ...SERVICES.map(({ slug }) => `/services/${slug}`),
  '/solutions',
  ...SOLUTIONS.map(({ slug }) => `/solutions/${slug}`),
  '/resources',
  ...RESOURCES.map(({ slug }) => `/resources/${slug}`),
  '/resources/blog',
  '/faq',
  '/contact',
  '/request-pickup',
  '/request-quote',
  '/track-trace',
  '/privacy',
  '/terms',
];

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const urlEntry = (loc: string, lastmod?: string) =>
  `  <url><loc>${escapeXml(loc)}</loc>${
    lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''
  }</url>`;

/** All published posts, following the API's pages (max 200 each). */
const fetchPosts = async () => {
  const posts: BlogPost[] = [];
  for (let page = 1; page <= 50; page += 1) {
    // eslint-disable-next-line no-await-in-loop -- pages are sequential by nature
    const data = await serverGet<Paginated<BlogPost>>(
      `/blogs/?page=${page}&page_size=200`,
    );
    if (!data) break;
    posts.push(...data.results);
    if (!data.next) break;
  }
  return posts;
};

const buildSitemap = (posts: BlogPost[]) => {
  const pages = STATIC_PATHS.flatMap((path) => [
    urlEntry(`${SITE_URL}${path}`),
    urlEntry(`${SITE_URL}/bm${path === '/' ? '' : path}`),
  ]);
  const blogPosts = posts
    .filter((post) => !post.no_index)
    .map((post) => urlEntry(blogPostUrl(post), post.updated_at));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages,
    ...blogPosts,
    '</urlset>',
  ].join('\n');
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const posts = await fetchPosts();
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.write(buildSitemap(posts));
  res.end();
  return { props: {} };
};

const Sitemap = () => null;

export default Sitemap;
