import "server-only";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { TeamMember } from "@/lib/entities/team";

const config = collections.team;

export function getAllTeam(): TeamMember[] {
  const rows = getDb().prepare(`SELECT * FROM ${config.table} ORDER BY id`).all() as Record<
    string,
    unknown
  >[];
  return rows.map((row) => deserializeRecord(config, row) as unknown as TeamMember);
}

export function getMember(id: number): TeamMember | null {
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  return row ? (deserializeRecord(config, row) as unknown as TeamMember) : null;
}
