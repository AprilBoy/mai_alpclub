import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import DeleteButton from "./DeleteButton";

export default async function CollectionListPage({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  const config = collections[collection];
  if (!config) notFound();

  const rows = getDb().prepare(`SELECT * FROM ${config.table}`).all() as Record<string, unknown>[];
  const records = rows.map((row) => deserializeRecord(config, row));
  const titleKey = config.fields.find((f) => f.key === "title" || f.key === "name")?.key ?? "id";

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "flex-end",
          marginBottom: 20,
        }}
      >
        <div>
          <span className="label">{config.label}</span>
          <h1 className="display" style={{ fontSize: 24, color: "var(--c-navy)", marginTop: 4 }}>
            Записи
          </h1>
        </div>
        <Link href={`/admin/${config.slug}/new`} className="btn-solid">
          + Добавить
        </Link>
      </div>
      <ul className="admin-list">
        {records.map((r) => (
          <li key={String(r.id)} className="admin-list-item">
            <Link href={`/admin/${config.slug}/${r.id}`}>{String(r[titleKey] ?? r.id)}</Link>
            <DeleteButton slug={config.slug} id={String(r.id)} />
          </li>
        ))}
      </ul>
      {records.length === 0 && <p style={{ color: "var(--c-muted)" }}>Пока пусто.</p>}
    </>
  );
}
