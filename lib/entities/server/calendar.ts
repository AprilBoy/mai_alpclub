import "server-only";
import { isHiddenSectionLink, type HomeSection } from "@/lib/entities/homeSections";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { CalendarEntry } from "@/lib/entities/calendar";

const config = collections.calendar;

export function getCalendarEntries(sections: HomeSection[]): CalendarEntry[] {
  const rows = getDb().prepare(`SELECT * FROM ${config.table} ORDER BY start`).all() as Record<
    string,
    unknown
  >[];
  return rows.map((row) => {
    const entry = deserializeRecord(config, row) as unknown as CalendarEntry;
    if (isHiddenSectionLink(entry.href, sections)) delete entry.href;
    return entry;
  });
}
