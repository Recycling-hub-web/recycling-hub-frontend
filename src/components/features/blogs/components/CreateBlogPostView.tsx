'use client';

import type { BlogBasePath } from '../hooks/useBlogPostStepForm';
import { BlogPostStepForm } from './BlogPostStepForm';

type CreateBlogPostViewProps = { basePath: BlogBasePath };

/** New post — the blog step form with nothing filled in. */
const CreateBlogPostView = ({ basePath }: CreateBlogPostViewProps) => (
  <BlogPostStepForm basePath={basePath} />
);

export { CreateBlogPostView };
