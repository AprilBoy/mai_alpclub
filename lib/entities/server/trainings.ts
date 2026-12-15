import "server-only";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { TrainingDetail } from "@/lib/entities/trainings";

const config = collections.trainings;

export function getAllTrainings(): TrainingDetail[] {
  const rows = getDb().prepare(`SELECT * FROM ${config.table} ORDER BY id`).all() as Record<
    string,
    unknown
  >[];
  return rows.map((row) => deserializeRecord(config, row) as unknown as TrainingDetail);
}

export function getTraining(id: number): TrainingDetail | null {
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  return row ? (deserializeRecord(config, row) as unknown as TrainingDetail) : null;
}
