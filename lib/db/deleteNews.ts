import { lstatSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import type Database from "better-sqlite3";
import { collections } from "./collections";
import { deserializeRecord } from "./serialize";

// Only names created by /api/admin/upload, never bundled site assets.
const uploadedImage = /^\/images\/\d{13}-[a-zA-Z0-9._-]+\.(?:jpe?g|png|gif|webp|svg)$/i;

export function deleteNews(db: Database.Database, id: string, root = "public") {
  const deleted = db.prepare("DELETE FROM news WHERE id = ? RETURNING gallery").get(id) as
    { gallery: string | null } | undefined;
  if (!deleted) return false;
  if (!deleted.gallery) return true;

  // Commit the deletion first. Keep other writers out between reference check and unlink.
  try {
    const gallery: unknown = JSON.parse(deleted.gallery);
    if (!Array.isArray(gallery)) return true;
    const paths = new Set(
      gallery.filter((src): src is string => typeof src === "string" && uploadedImage.test(src)),
    );
    if (!paths.size) return true;
    db.transaction(() => {
      for (const config of Object.values(collections)) {
        for (const row of db.prepare(`SELECT * FROM ${config.table}`).iterate()) {
          // Include disabled sections, nested galleries, story blocks and rich text.
          const record = deserializeRecord(config, row as Record<string, unknown>);
          const text = JSON.stringify(record).replace(/%([a-f\d]{2})/gi, (_, hex) =>
            String.fromCharCode(parseInt(hex, 16)),
          );
          for (const src of paths) {
            if (text.includes(src)) paths.delete(src);
          }
          if (!paths.size) return;
        }
      }
      for (const src of paths) {
        try {
          const file = join(root, src);
          if (lstatSync(file, { throwIfNoEntry: false })?.isFile()) unlinkSync(file);
        } catch (error) {
          console.error("Не удалось удалить фото новости", src, error);
        }
      }
    }).immediate();
  } catch (error) {
    console.error("Не удалось проверить ссылки на фотографии новости", id, error);
  }
  return true;
}
