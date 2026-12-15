import { NextRequest, NextResponse } from "next/server";
import { deleteNews } from "@/lib/db/deleteNews";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord, serializeRecord } from "@/lib/db/serialize";
import { getSession } from "@/lib/admin/session";

type Params = Promise<{ collection: string; id: string }>;

export async function GET(_req: NextRequest, { params }: { params: Params }) {
  if (!(await getSession())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { collection, id } = await params;
  const config = collections[collection];
  if (!config) return NextResponse.json({ error: "unknown collection" }, { status: 404 });

  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json(deserializeRecord(config, row));
}

export async function PUT(req: NextRequest, { params }: { params: Params }) {
  if (!(await getSession())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { collection, id } = await params;
  const config = collections[collection];
  if (!config) return NextResponse.json({ error: "unknown collection" }, { status: 404 });

  const body = await req.json();
  const row = serializeRecord(config, { ...body, id });
  const assignments = config.fields
    .filter((f) => f.key !== "id")
    .map((f) => `${f.key} = @${f.key}`)
    .join(", ");

  const result = getDb()
    .prepare(`UPDATE ${config.table} SET ${assignments} WHERE id = @id`)
    .run(row);
  if (result.changes === 0) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  if (!(await getSession())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { collection, id } = await params;
  const config = collections[collection];
  if (!config) return NextResponse.json({ error: "unknown collection" }, { status: 404 });

  const db = getDb();
  const deleted =
    collection === "news"
      ? deleteNews(db, id)
      : db.prepare(`DELETE FROM ${config.table} WHERE id = ?`).run(id).changes > 0;
  if (!deleted) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}
