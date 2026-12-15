import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { collections } from "./collections";

const dbPath = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "app.db");

let db: Database.Database | undefined;

// ponytail: idempotent CREATE TABLE IF NOT EXISTS + additive ALTER TABLE on
// every connect, no migrations table/history — fine as long as columns only
// ever get added, never renamed/dropped. Reach for real migrations if the
// schema needs anything more than that.
function ensureColumns(db: Database.Database) {
  for (const config of Object.values(collections)) {
    const existing = new Set(
      (db.prepare(`PRAGMA table_info(${config.table})`).all() as { name: string }[]).map(
        (c) => c.name,
      ),
    );
    for (const field of config.fields) {
      if (!existing.has(field.key)) {
        db.exec(`ALTER TABLE ${config.table} ADD COLUMN ${field.key} TEXT`);
      }
    }
  }
}

// one-off: news.content used to be a JSON array of paragraph strings, now
// it's a single HTML string (rich text editor). Idempotent — old rows are
// the only ones whose value still starts with "[", so this becomes a no-op
// after the first successful run.
function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function migrateNewsContentToHtml(db: Database.Database) {
  const rows = db.prepare("SELECT id, content FROM news").all() as {
    id: number;
    content: string;
  }[];
  for (const row of rows) {
    if (typeof row.content !== "string" || !row.content.trim().startsWith("[")) continue;
    try {
      const paragraphs = JSON.parse(row.content);
      if (!Array.isArray(paragraphs)) continue;
      const html = paragraphs.map((p) => `<p>${escapeHtml(String(p))}</p>`).join("");
      db.prepare("UPDATE news SET content = ? WHERE id = ?").run(html, row.id);
    } catch {
      // not valid JSON — leave as-is
    }
  }
}

// one-off: news had a single "image" cover column, now it's "gallery" (a
// JSON array of paths, several photos). Copies the old value in if the old
// column is still physically present and gallery is still empty — no-op
// once gallery has a value (or the old column has been fully removed).
function migrateNewsImageToGallery(db: Database.Database) {
  const columns = new Set(
    (db.prepare("PRAGMA table_info(news)").all() as { name: string }[]).map((c) => c.name),
  );
  if (!columns.has("image")) return;

  const rows = db.prepare("SELECT id, image, gallery FROM news").all() as {
    id: number;
    image: string | null;
    gallery: string | null;
  }[];
  for (const row of rows) {
    if (!row.image || row.gallery) continue;
    db.prepare("UPDATE news SET gallery = ? WHERE id = ?").run(JSON.stringify([row.image]), row.id);
  }
}

export function getDb(): Database.Database {
  if (db) return db;

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(fs.readFileSync(path.join(process.cwd(), "lib/db/schema.sql"), "utf-8"));
  ensureColumns(db);
  migrateNewsContentToHtml(db);
  migrateNewsImageToGallery(db);

  return db;
}
