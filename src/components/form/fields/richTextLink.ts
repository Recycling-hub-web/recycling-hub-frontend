// A minimal link mark for RichTextEditor. @tiptap/extension-link is not
// used: its dependency linkifyjs ships a Unicode-property regex (\p{L})
// that this project's Babel setup (.babelrc → next/babel) can't compile.
// No autolinking: links are added from the toolbar only.
import { Mark, mergeAttributes } from '@tiptap/react';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    link: {
      setLink: (attributes: { href: string }) => ReturnType;
      unsetLink: () => ReturnType;
    };
  }
}

const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i;

export const isSafeHref = (href: string) => SAFE_HREF.test(href.trim());

export const RichTextLink = Mark.create({
  name: 'link',
  priority: 1000,
  inclusive: false,
  // Typing at a link's edge doesn't extend it.
  exitable: true,

  addAttributes() {
    return {
      href: { default: null },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'a[href]',
        getAttrs: (element) => {
          const href = (element as HTMLElement).getAttribute('href') ?? '';
          return isSafeHref(href) ? { href } : false;
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'a',
      mergeAttributes(HTMLAttributes, { rel: 'noopener noreferrer' }),
      0,
    ];
  },

  addCommands() {
    return {
      setLink:
        (attributes) =>
        ({ commands }) =>
          isSafeHref(attributes.href)
            ? commands.setMark(this.name, attributes)
            : false,
      unsetLink:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name, { extendEmptyMarkRange: true }),
    };
  },
});
