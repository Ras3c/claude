import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import NewNoteForm from "./NewNoteForm";

export default async function NewNotePage() {
  const session = await getSession();
  if (!session) redirect("/authenticate");

  return <NewNoteForm />;
}
