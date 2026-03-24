import { auth } from "@/lib/auth";
import { updateNote, deleteNote } from "@/lib/notes";
import { headers } from "next/headers";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const title =
    typeof body.title === "string" ? body.title.trim().slice(0, 500) : undefined;
  const contentJson =
    body.contentJson &&
    typeof body.contentJson === "object" &&
    !Array.isArray(body.contentJson)
      ? JSON.stringify(body.contentJson).slice(0, 500_000)
      : undefined;

  const note = updateNote(session.user.id, id, { title, contentJson });
  if (!note) return new Response(null, { status: 404 });
  return Response.json(note);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 401 });

  const { id } = await params;
  deleteNote(session.user.id, id);
  return new Response(null, { status: 204 });
}
