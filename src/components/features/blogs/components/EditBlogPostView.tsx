'use client';

import { usePortalLocale } from '../../../../contexts/PortalLocaleContext';
import { Loading } from '../../../ui/loading/Loading';
import { useBlogPost } from '../hooks';
import type { BlogBasePath } from '../hooks/useBlogPostStepForm';
import { BlogPostStepForm } from './BlogPostStepForm';

type EditBlogPostViewProps = {
  postId: string;
  basePath: BlogBasePath;
};

/** Edit post — loads the post, then the same step form as New post,
 * filled in. Every step is reachable straight away. */
const EditBlogPostView = ({ postId, basePath }: EditBlogPostViewProps) => {
  const { t } = usePortalLocale();
  const { post, loading, error } = useBlogPost(postId);

  if (loading) return <Loading text={t('Loading post…')} />;

  if (error || !post) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error || t('Post not found.')}
      </div>
    );
  }

  return <BlogPostStepForm key={post.id} basePath={basePath} post={post} />;
};

export { EditBlogPostView };
