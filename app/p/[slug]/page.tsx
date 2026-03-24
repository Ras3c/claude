import { notFound } from "next/navigation";
import { getNoteByPublicSlug } from "@/lib/notes";
import NoteViewer from "@/components/NoteViewer";

export default async function PublicNotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = getNoteByPublicSlug(slug);

  if (!note) notFound();

  return (
    <main className="min-h-screen bg-white dark:bg-neutral-950">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-8 text-4xl font-bold text-neutral-900 dark:text-neutral-100">
          {note.title}
        </h1>
        <NoteViewer contentJson={note.contentJson} />
      </div>
    </main>
  );
}
