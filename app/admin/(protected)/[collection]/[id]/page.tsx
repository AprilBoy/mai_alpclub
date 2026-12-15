import { notFound } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import { getRefOptions } from "@/lib/db/server/refOptions";
import CollectionForm from "../CollectionForm";

export default async function EditRecordPage({
  params,
}: {
  params: Promise<{ collection: string; id: string }>;
}) {
  const { collection, id } = await params;
  const config = collections[collection];
  if (!config) notFound();

  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  if (!row) notFound();

  return (
    <>
      <span className="label">{config.label}</span>
      <h1
        className="display"
        style={{ fontSize: 24, color: "var(--c-navy)", margin: "4px 0 24px" }}
      >
        {String(row.id)}
      </h1>
      <CollectionForm
        config={config}
        mode="edit"
        initial={deserializeRecord(config, row)}
        refOptions={getRefOptions(config)}
      />
    </>
  );
}
