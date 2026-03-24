import { getSession } from "@/lib/session";
import { getNoteById } from "@/lib/notes";
import NoteViewer from "@/components/NoteViewer";
import DeleteNoteButton from "@/components/DeleteNoteButton";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/authenticate");

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
        >
          ← Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/notes/${note.id}/edit`}
            className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Edit
          </Link>
          <DeleteNoteButton noteId={note.id} />
        </div>
      </div>

      <h1 className="mb-8 text-3xl font-bold text-neutral-900 dark:text-neutral-100">
        {note.title}
      </h1>

      <NoteViewer contentJson={note.contentJson} />
    </main>
  );
}
