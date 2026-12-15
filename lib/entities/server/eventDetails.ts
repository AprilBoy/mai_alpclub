import "server-only";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { EventDetail } from "@/lib/entities/eventDetails";

// events + eventDetails are merged into one "events" table (architecture note
// 04) — this reads the same row, just typed to the detail-only fields.
const config = collections.events;

export function getEventDetail(id: number): EventDetail | null {
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  return row ? (deserializeRecord(config, row) as unknown as EventDetail) : null;
}
