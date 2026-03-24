import { getSession } from "@/lib/session";
import { getNoteById } from "@/lib/notes";
import { redirect, notFound } from "next/navigation";
import EditNoteForm from "./EditNoteForm";

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/authenticate");

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note) notFound();

  return <EditNoteForm note={note} />;
}
