import "server-only";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { Event } from "@/lib/entities/events";

const config = collections.events;

export function getAllEvents(): Event[] {
  const rows = getDb().prepare(`SELECT * FROM ${config.table} ORDER BY id`).all() as Record<
    string,
    unknown
  >[];
  return rows.map((row) => deserializeRecord(config, row) as unknown as Event);
}

export function getEvent(id: number): Event | null {
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  return row ? (deserializeRecord(config, row) as unknown as Event) : null;
}
