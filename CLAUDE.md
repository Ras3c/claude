# CLAUDE.md

We're building the app described in @SPEC.md. Read that file for general architectural task os to double-check the exact database structure, tech stack or applicaction architecture.

Keep your replies extremely concise and focus on conveyieng the key information. No unnecessary fluff, no long code snippets.

Whenever working with any third-party library or something similar, you must look up the official documentation to ensure that you're working with up-to-date information.
Use the DocExplorer subagent for efficient documentation lookup.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev       # Start development server
bun run build     # Production build
bun run start     # Start production server
bun run lint      # Run ESLint
```

> This project uses **Bun** as the runtime (not Node/npm). Always use `bun` instead of `npm`/`node`.

## Architecture

This is a **Note Taking Web App** built with Next.js App Router. See `SPEC.md` for the full technical specification.

### Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Runtime | Bun |
| Language | TypeScript |
| Styling | TailwindCSS 4 |
| Auth | better-auth |
| Database | SQLite via Bun's built-in SQLite client (raw SQL, no ORM) |
| Editor | TipTap |

### Key Directories (planned per spec)

- `app/` — Next.js App Router pages and layouts
  - `app/(auth)/login` and `app/(auth)/register` — auth pages
  - `app/dashboard/` — authenticated note list
  - `app/notes/[id]/` — note editor
  - `app/p/[slug]/` — public read-only note pages
  - `app/api/notes/` — REST-like route handlers for notes CRUD
  - `app/api/notes/[id]/share/` — sharing toggle endpoint
  - `app/api/public-notes/[slug]/` — unauthenticated public note read
- `lib/db.ts` — Bun SQLite singleton + query helpers (`getDb`, `query<T>`, `get<T>`, `run`)
- `lib/notes.ts` — Note repository functions (all queries scoped by `user_id`)
- `lib/auth.ts` — better-auth configuration
- `components/` — `NoteList`, `NoteEditor`, `ShareToggle`, `DeleteNoteButton`, `PublicNoteViewer`
- `data/app.db` — SQLite database file

### Data Flow

- **Auth:** better-auth manages `user`, `session`, `account`, `verification` tables. Do NOT write migrations for these — run `npx auth@latest migrate`.
- **Notes table:** managed manually via `scripts/init-db.ts` or a `.sql` file. Schema defined in `SPEC.md` §5.
- **Session access in route handlers:**
  ```typescript
  import { auth } from "@/lib/auth";
  import { headers } from "next/headers";
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 401 });
  ```
- **TipTap content** is stored as `JSON.stringify(editor.getJSON())` and parsed back on load. Never store raw HTML.

### Critical Rules

- All note DB queries **must** filter by `user_id` to enforce authorization.
- Public slugs use `nanoid()` with 16+ characters.
- `GET /api/notes` list responses omit `contentJson` for performance.
- `is_public = 0` → public slug returns 404 (never leak private notes).
- better-auth uses **camelCase** column names in its tables (`userId`, `emailVerified`, etc.) — match exactly in raw SQL.
