import Link from "next/link";
import { getDb } from "@/lib/db/client";
import { collectionList } from "@/lib/db/collections";

export default function AdminDashboard() {
  const db = getDb();
  const counts = collectionList.map((c) => ({
    ...c,
    count: (db.prepare(`SELECT COUNT(*) AS n FROM ${c.table}`).get() as { n: number }).n,
  }));

  return (
    <>
      <span className="label">Обзор</span>
      <h1
        className="display"
        style={{ fontSize: 26, color: "var(--c-navy)", margin: "8px 0 20px" }}
      >
        Разделы
      </h1>
      <div className="admin-card-grid">
        {counts.map((c) => (
          <Link key={c.slug} href={`/admin/${c.slug}`} className="admin-stat-card card-hover">
            <span className="admin-stat-label">{c.label}</span>
            <span className="admin-stat-n">{c.count}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
