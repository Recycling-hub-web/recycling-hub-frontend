import { ASSETS, BRAND } from '../../../../constants/content';
import type { BlogPost } from '../types';

/** schema.org JSON-LD for a public blog post, built only from the post's
 * own data and the company facts — no per-post SEO fields. One @graph:
 * the company, the post (BlogPosting, or NewsArticle for News), the
 * breadcrumb, and FAQPage when the post has FAQs (the same ones the page
 * shows). Pure: no React. */

const SITE_URL = `https://${BRAND.website}`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Public URL of a post. Its canonical is the version in its own
 * language: /resources/blog/… for English, /bm/resources/blog/… for BM. */
const blogPostUrl = (post: Pick<BlogPost, 'slug' | 'language'>) =>
  `${SITE_URL}${post.language === 'bm' ? '/bm' : ''}/resources/blog/${post.slug}`;

const organization = () => ({
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: BRAND.name,
  legalName: BRAND.legalName,
  identifier: {
    '@type': 'PropertyValue',
    propertyID: 'SSM',
    value: BRAND.registrationNo,
  },
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}${ASSETS.logo.combinedColor}`,
  email: BRAND.email,
  telephone: '+60-11-6766-3035',
  areaServed: [
    { '@type': 'AdministrativeArea', name: 'Klang Valley' },
    { '@type': 'Country', name: 'Malaysia' },
  ],
});

type Labels = { home: string; blog: string };

const buildBlogPostJsonLd = (post: BlogPost, labels: Labels) => {
  const url = blogPostUrl(post);
  const prefix = post.language === 'bm' ? '/bm' : '';
  const description = post.meta_description || post.excerpt;
  const graph: Record<string, unknown>[] = [
    organization(),
    {
      '@type': post.content_type === 'news' ? 'NewsArticle' : 'BlogPosting',
      '@id': `${url}#article`,
      mainEntityOfPage: url,
      url,
      headline: (post.meta_title || post.title).slice(0, 110),
      description,
      image: post.cover_image?.public_url
        ? [post.cover_image.public_url]
        : undefined,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      inLanguage: post.language === 'bm' ? 'ms-MY' : 'en-MY',
      author: { '@id': ORGANIZATION_ID },
      publisher: { '@id': ORGANIZATION_ID },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: labels.home,
          item: `${SITE_URL}${prefix || '/'}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: labels.blog,
          item: `${SITE_URL}${prefix}/resources/blog`,
        },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];
  if (post.faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      mainEntity: post.faqs.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
};

/** Safe to drop into a <script> tag. */
const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, '\\u003c');

export { blogPostUrl, buildBlogPostJsonLd, serializeJsonLd, SITE_URL };
