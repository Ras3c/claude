import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { setNotePublic } from "@/lib/notes";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 401 });

  const { id } = await params;
  const { isPublic } = await req.json();

  const note = setNotePublic(session.user.id, id, Boolean(isPublic));
  if (!note) return new Response(null, { status: 404 });

  return Response.json({ id: note.id, isPublic: note.isPublic, publicSlug: note.publicSlug });
}
