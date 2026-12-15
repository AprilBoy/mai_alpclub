import "server-only";
import { getDb } from "@/lib/db/client";
import { collections, refLabelKey, type CollectionConfig } from "@/lib/db/collections";

export type RefOptions = Record<string, { value: string; label: string }[]>;

/** For every "reference" field in a collection, fetch id+label pairs from the referenced collection. */
export function getRefOptions(config: CollectionConfig): RefOptions {
  const refOptions: RefOptions = {};

  for (const field of config.fields) {
    if (field.kind !== "reference" || !field.refCollection) continue;
    const refConfig = collections[field.refCollection];
    if (!refConfig) continue;

    const labelKey = refLabelKey(refConfig);
    const rows = getDb()
      .prepare(`SELECT id, ${labelKey} FROM ${refConfig.table} ORDER BY id`)
      .all() as Record<string, unknown>[];

    refOptions[field.key] = rows.map((row) => ({
      value: `/${refConfig.slug}/${row.id}`,
      label: String(row[labelKey] ?? row.id),
    }));
  }

  return refOptions;
}
