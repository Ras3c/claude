import { auth } from "@/lib/auth";
import { createNote } from "@/lib/notes";
import { headers } from "next/headers";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const title =
    typeof body.title === "string"
      ? body.title.trim().slice(0, 500)
      : undefined;
  const contentJson =
    body.contentJson && typeof body.contentJson === "object" && !Array.isArray(body.contentJson)
      ? JSON.stringify(body.contentJson).slice(0, 500_000)
      : undefined;

  const note = createNote(session.user.id, { title, contentJson });

  return Response.json(note, { status: 201 });
}
