import "server-only";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { Story } from "@/lib/entities/stories";

const config = collections.stories;

export function getAllStories(): Story[] {
  const rows = getDb().prepare(`SELECT * FROM ${config.table} ORDER BY id`).all() as Record<
    string,
    unknown
  >[];
  return rows.map((row) => deserializeRecord(config, row) as unknown as Story);
}

export function getStory(id: number): Story | null {
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  return row ? (deserializeRecord(config, row) as unknown as Story) : null;
}
