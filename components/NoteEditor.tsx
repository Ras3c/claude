"use client";

import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/react";

type Props = {
  onChange: (json: JSONContent) => void;
  initialContent?: JSONContent;
};

// ── Icons ──────────────────────────────────────────────────────────────────

function IconBold() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <path d="M6 4h8a4 4 0 0 1 0 8H6zm0 8h9a4 4 0 0 1 0 8H6z" />
    </svg>
  );
}
function IconItalic() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <path d="M11 4h6v2h-2.3l-3.4 12H13v2H7v-2h2.3l3.4-12H11z" />
    </svg>
  );
}
function IconH1() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <path d="M3 4h2v7h4V4h2v16H9v-7H5v7H3zm12 3l2-1v13h-2z" />
    </svg>
  );
}
function IconH2() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <path d="M3 4h2v7h4V4h2v16H9v-7H5v7H3zm10 9c0-2.2 3.5-2.5 3.5-4 0-.8-.5-1-1-1-.8 0-1.2.6-1.2 1.4H12.5C12.5 7.6 13.5 6 15.5 6c1.8 0 3 1 3 2.9 0 2.6-3.5 2.8-3.5 4.6H18.5V15h-5.5v-2z" />
    </svg>
  );
}
function IconH3() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <path d="M3 4h2v7h4V4h2v16H9v-7H5v7H3zm10 8.5h1.5c.8 0 1.5.4 1.5 1.2 0 .9-.6 1.3-1.5 1.3-1 0-1.5-.6-1.5-1.5H11.5C11.5 15 12.7 16 14.5 16c1.9 0 3.5-1 3.5-2.8 0-.9-.5-1.6-1.3-1.9.7-.3 1.1-1 1.1-1.8C17.8 7.6 16.4 7 14.5 7c-1.7 0-3 1-3 2.7h1.8c0-.8.5-1.2 1.2-1.2.8 0 1.2.4 1.2 1.1 0 .8-.5 1.2-1.3 1.2H13z" />
    </svg>
  );
}
function IconParagraph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <path d="M13 4a4 4 0 0 1 0 8H10v8H8V4zm0 6a2 2 0 0 0 0-4h-3v4z" />
    </svg>
  );
}
function IconBulletList() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <circle cx="4" cy="7" r="1.5" />
      <circle cx="4" cy="12" r="1.5" />
      <circle cx="4" cy="17" r="1.5" />
      <rect x="7" y="6" width="13" height="2" rx="1" />
      <rect x="7" y="11" width="13" height="2" rx="1" />
      <rect x="7" y="16" width="13" height="2" rx="1" />
    </svg>
  );
}
function IconCode() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}
function IconCodeBlock() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
      <rect x="2" y="3" width="20" height="18" rx="2" />
      <polyline points="8 9 4 12 8 15" />
      <polyline points="16 9 20 12 16 15" />
    </svg>
  );
}
function IconHr() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
      <rect x="2" y="11" width="20" height="2" rx="1" />
    </svg>
  );
}

// ── Toolbar button ──────────────────────────────────────────────────────────

function ToolbarButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex items-center justify-center rounded-md p-1.5 transition-colors ${
        active
          ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
      }`}
    >
      {children}
    </button>
  );
}

function Separator() {
  return <div className="mx-1 h-5 w-px bg-neutral-200 dark:bg-neutral-700" aria-hidden />;
}

// ── Editor ──────────────────────────────────────────────────────────────────

export default function NoteEditor({ onChange, initialContent }: Props) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] } })],
    content: initialContent ?? { type: "doc", content: [] },
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  const state = useEditorState({
    editor,
    selector: (ctx) => ({
      bold: ctx.editor?.isActive("bold") ?? false,
      italic: ctx.editor?.isActive("italic") ?? false,
      h1: ctx.editor?.isActive("heading", { level: 1 }) ?? false,
      h2: ctx.editor?.isActive("heading", { level: 2 }) ?? false,
      h3: ctx.editor?.isActive("heading", { level: 3 }) ?? false,
      paragraph: ctx.editor?.isActive("paragraph") ?? false,
      bulletList: ctx.editor?.isActive("bulletList") ?? false,
      code: ctx.editor?.isActive("code") ?? false,
      codeBlock: ctx.editor?.isActive("codeBlock") ?? false,
    }),
  });

  if (!editor || !state) return null;

  return (
    <div className="flex flex-col rounded-lg border border-neutral-200 overflow-hidden dark:border-neutral-700 flex-1 min-h-0">
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="flex flex-wrap items-center gap-0.5 border-b border-neutral-200 bg-neutral-50 px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900"
      >
        {/* Text style */}
        <ToolbarButton label="Bold (Ctrl+B)" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
          <IconBold />
        </ToolbarButton>
        <ToolbarButton label="Italic (Ctrl+I)" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <IconItalic />
        </ToolbarButton>

        <Separator />

        {/* Headings */}
        <ToolbarButton label="Heading 1" active={state.h1} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
          <IconH1 />
        </ToolbarButton>
        <ToolbarButton label="Heading 2" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <IconH2 />
        </ToolbarButton>
        <ToolbarButton label="Heading 3" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <IconH3 />
        </ToolbarButton>
        <ToolbarButton label="Paragraph" active={state.paragraph} onClick={() => editor.chain().focus().setParagraph().run()}>
          <IconParagraph />
        </ToolbarButton>

        <Separator />

        {/* Lists & blocks */}
        <ToolbarButton label="Bullet list" active={state.bulletList} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <IconBulletList />
        </ToolbarButton>
        <ToolbarButton label="Inline code" active={state.code} onClick={() => editor.chain().focus().toggleCode().run()}>
          <IconCode />
        </ToolbarButton>
        <ToolbarButton label="Code block" active={state.codeBlock} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          <IconCodeBlock />
        </ToolbarButton>

        <Separator />

        {/* Insert */}
        <ToolbarButton label="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <IconHr />
        </ToolbarButton>
      </div>

      <EditorContent
        editor={editor}
        className="prose prose-neutral dark:prose-invert max-w-none flex-1 overflow-y-auto p-5 text-base focus-within:outline-none bg-white dark:bg-neutral-950 [&_.tiptap]:min-h-full [&_.tiptap]:outline-none"
      />
    </div>
  );
}
