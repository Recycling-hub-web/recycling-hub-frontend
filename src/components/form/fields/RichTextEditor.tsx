'use client';

// Tiptap-based rich text field. Emits HTML ('' when empty). Headings are
// H2/H3 only — the page title is a page's one H1. Whatever it emits, the
// server must still sanitise before storing or rendering it (blog posts:
// apps.blogs.content.clean_content).
import Blockquote from '@tiptap/extension-blockquote';
import Bold from '@tiptap/extension-bold';
import Document from '@tiptap/extension-document';
import HardBreak from '@tiptap/extension-hard-break';
import Heading from '@tiptap/extension-heading';
import Italic from '@tiptap/extension-italic';
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { Dropcursor, Gapcursor, UndoRedo } from '@tiptap/extensions';
import { EditorContent, useEditor } from '@tiptap/react';
import {
  Bold as BoldIcon,
  Check,
  Heading2,
  Heading3,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Pilcrow,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { getNestedValue } from '../utils';
import { isSafeHref, RichTextLink } from './richTextLink';

type RichTextEditorProps = {
  label: string;
  field: string;
  required?: boolean;
  formData: Record<string, unknown>;
  errors?: Record<string, string>;
  updateFormData: (field: string, value: string) => void;
  onBlur?: () => void;
};

const ToolbarButton = ({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: ReactNode;
}) => (
  <button
    type="button"
    onMouseDown={(e) => {
      e.preventDefault();
      onClick();
    }}
    title={title}
    aria-label={title}
    aria-pressed={active ?? false}
    className={`flex size-9 items-center justify-center rounded transition sm:size-7 ${
      active
        ? 'bg-brand-100 text-brand-700'
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
    }`}
  >
    {children}
  </button>
);

const RichTextEditor = ({
  label,
  field,
  required = false,
  formData,
  errors,
  updateFormData,
  onBlur,
}: RichTextEditorProps) => {
  const value = (getNestedValue(formData, field) as string | undefined) ?? '';
  const error = errors?.[field];

  const [linkPopover, setLinkPopover] = useState(false);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const linkLabelRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      // Only what the server keeps (apps.blogs.content.ALLOWED_TAGS).
      Document,
      Paragraph,
      Text,
      Heading.configure({ levels: [2, 3] }),
      Bold,
      Italic,
      BulletList,
      OrderedList,
      ListItem,
      Blockquote,
      HardBreak,
      RichTextLink,
      UndoRedo,
      Dropcursor,
      Gapcursor,
    ],
    content: value,
    // Rendered on the client only — avoids a server/client mismatch.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'rich-text outline-none min-h-[200px] px-3 py-2 text-sm',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        ...(error ? { 'aria-invalid': 'true' } : {}),
      },
    },
    onBlur() {
      onBlur?.();
    },
    onUpdate({ editor: e }) {
      const html = e.getHTML();
      updateFormData(field, html === '<p></p>' ? '' : html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value === '' && editor.getHTML() !== '<p></p>') {
      editor.commands.clearContent();
    }
  }, [value, editor]);

  const openLinkPopover = useCallback(() => {
    if (!editor) return;
    const existing = editor.getAttributes('link').href ?? '';
    const selection = editor.state.doc.cut(
      editor.state.selection.from,
      editor.state.selection.to,
    ).textContent;
    setLinkUrl(existing);
    setLinkLabel(selection || '');
    setLinkPopover(true);
    setTimeout(() => linkLabelRef.current?.focus(), 50);
  }, [editor]);

  const applyLink = useCallback(() => {
    if (!editor) return;
    const typed = linkUrl.trim();
    // "example.com" → https://example.com; other schemes (javascript:,
    // data:…) are dropped.
    let url = typed;
    if (typed && !isSafeHref(typed)) {
      url = /^[a-z][a-z0-9+.-]*:/i.test(typed) ? '' : `https://${typed}`;
    }
    if (!url) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      const chain = editor.chain().focus().extendMarkRange('link');
      if (linkLabel.trim()) {
        // A text node with a link mark — never an HTML string built from
        // what was typed.
        chain
          .insertContent({
            type: 'text',
            text: linkLabel.trim(),
            marks: [{ type: 'link', attrs: { href: url } }],
          })
          .run();
      } else {
        chain.setLink({ href: url }).run();
      }
    }
    setLinkPopover(false);
    setLinkLabel('');
    setLinkUrl('');
  }, [editor, linkUrl, linkLabel]);

  const cancelLink = () => {
    setLinkPopover(false);
    setLinkLabel('');
    setLinkUrl('');
  };

  return (
    <div className="mb-4" data-field={field}>
      <label className="block text-sm font-medium text-slate-900">
        {label} {required && <span className="text-red-600">*</span>}
      </label>

      <div
        className={`mt-2 overflow-hidden rounded-xl border transition-colors focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500 ${
          error ? 'border-red-500' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
          <ToolbarButton
            onClick={() => editor?.chain().focus().setParagraph().run()}
            active={editor?.isActive('paragraph')}
            title="Paragraph"
          >
            <Pilcrow className="size-3.5" />
          </ToolbarButton>

          <ToolbarButton
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
            active={editor?.isActive('heading', { level: 2 })}
            title="Heading"
          >
            <Heading2 className="size-3.5" />
          </ToolbarButton>

          <ToolbarButton
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
            active={editor?.isActive('heading', { level: 3 })}
            title="Subheading"
          >
            <Heading3 className="size-3.5" />
          </ToolbarButton>

          <div className="mx-1.5 h-4 w-px bg-slate-200" />

          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleBold().run()}
            active={editor?.isActive('bold')}
            title="Bold"
          >
            <BoldIcon className="size-3.5" />
          </ToolbarButton>

          <div className="mx-1.5 h-4 w-px bg-slate-200" />

          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            active={editor?.isActive('bulletList')}
            title="Bullet list"
          >
            <List className="size-3.5" />
          </ToolbarButton>

          <ToolbarButton
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            active={editor?.isActive('orderedList')}
            title="Numbered list"
          >
            <ListOrdered className="size-3.5" />
          </ToolbarButton>

          <div className="mx-1.5 h-4 w-px bg-slate-200" />

          <ToolbarButton
            onClick={openLinkPopover}
            active={editor?.isActive('link')}
            title="Add link"
          >
            <Link2 className="size-3.5" />
          </ToolbarButton>

          {editor?.isActive('link') && (
            <ToolbarButton
              onClick={() => editor.chain().focus().unsetLink().run()}
              title="Remove link"
            >
              <Link2Off className="size-3.5" />
            </ToolbarButton>
          )}
        </div>

        {linkPopover && (
          <div className="flex flex-col gap-2 border-b border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <div className="flex flex-1 flex-col gap-1.5 sm:flex-row">
                <input
                  ref={linkLabelRef}
                  type="text"
                  aria-label="Link text"
                  placeholder="Label (optional)"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  className="h-8 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 sm:w-40"
                />
                <input
                  type="url"
                  aria-label="Link address"
                  placeholder="https://example.com"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applyLink();
                    if (e.key === 'Escape') cancelLink();
                  }}
                  className="h-8 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <button
                type="button"
                aria-label="Apply link"
                onClick={applyLink}
                className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-700 text-white transition hover:bg-brand-800"
              >
                <Check className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Cancel link"
                onClick={cancelLink}
                className="flex size-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        )}

        <EditorContent editor={editor} />
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export { RichTextEditor };
