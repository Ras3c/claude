import { Database } from "bun:sqlite";
import { resolve } from "path";

// const DB_PATH = process.env.DB_PATH ?? resolve(import.meta.dir, "../data/app.db");
const db = new Database("data/app.db", { create: true });  
// const db = new Database(DB_PATH, { create: true });

db.exec("PRAGMA journal_mode=WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id           TEXT    PRIMARY KEY,
    user_id      TEXT    NOT NULL,
    title        TEXT    NOT NULL,
    content_json TEXT    NOT NULL,
    is_public    INTEGER NOT NULL DEFAULT 0,
    public_slug  TEXT    UNIQUE,
    created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES user(id)
  );
  CREATE INDEX IF NOT EXISTS idx_notes_user_id     ON notes(user_id);
  CREATE INDEX IF NOT EXISTS idx_notes_public_slug ON notes(public_slug);
  CREATE INDEX IF NOT EXISTS idx_notes_is_public   ON notes(is_public);
`);

export { db };

export function query<T>(sql: string, params: unknown[] = []): T[] {
  return db.prepare(sql).all(...(params as Parameters<ReturnType<typeof db.prepare>["all"]>)) as T[];
}

export function get<T>(sql: string, params: unknown[] = []): T | undefined {
  return db.prepare(sql).get(...(params as Parameters<ReturnType<typeof db.prepare>["get"]>)) as T | undefined;
}

export function run(sql: string, params: unknown[] = []): void {
  db.prepare(sql).run(...(params as Parameters<ReturnType<typeof db.prepare>["run"]>));
}
