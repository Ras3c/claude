"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import NoteEditor from "@/components/NoteEditor";
import ShareToggle from "@/components/ShareToggle";
import type { Note } from "@/lib/notes";
import type { JSONContent } from "@tiptap/react";

export default function EditNoteForm({ note }: { note: Note }) {
  const router = useRouter();
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState<JSONContent>(() => {
    try {
      return JSON.parse(note.contentJson) as JSONContent;
    } catch {
      return { type: "doc", content: [] };
    }
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || "Untitled note",
          contentJson: content,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");
      router.push(`/notes/${note.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3 sm:flex-row sm:items-center sm:gap-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex-1">
          <label htmlFor="note-title" className="sr-only">Note title</label>
          <input
            id="note-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled note"
            className="w-full bg-transparent text-2xl font-semibold text-neutral-900 placeholder:text-neutral-400 focus:outline-none sm:text-3xl dark:text-neutral-100 dark:placeholder:text-neutral-600"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <Link
            href={`/notes/${note.id}`}
            className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 transition-colors dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col px-4 py-4">
        <NoteEditor initialContent={content} onChange={setContent} />
      </div>

      <div className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
        <ShareToggle noteId={note.id} initialIsPublic={note.isPublic} initialSlug={note.publicSlug} />
      </div>
    </form>
  );
}
