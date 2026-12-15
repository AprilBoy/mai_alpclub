import { isJsonFieldKind, type CollectionConfig } from "./collections";

/** DB row (JSON fields as TEXT) -> plain record (JSON fields parsed). */
export function deserializeRecord(config: CollectionConfig, row: Record<string, unknown>) {
  const record: Record<string, unknown> = {};
  for (const field of config.fields) {
    const value = row[field.key];
    record[field.key] =
      isJsonFieldKind(field.kind) && typeof value === "string" ? JSON.parse(value) : value;
  }
  return record;
}

/** Plain record (from a form/API body) -> DB row params (JSON fields stringified). */
export function serializeRecord(config: CollectionConfig, record: Record<string, unknown>) {
  const row: Record<string, unknown> = {};
  for (const field of config.fields) {
    const value = record[field.key];
    row[field.key] = isJsonFieldKind(field.kind)
      ? JSON.stringify(value ?? (field.optional ? null : []))
      : (value ?? null);
  }
  return row;
}
