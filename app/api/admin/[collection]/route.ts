import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord, serializeRecord } from "@/lib/db/serialize";
import { getSession } from "@/lib/admin/session";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ collection: string }> },
) {
  if (!(await getSession())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const config = collections[(await params).collection];
  if (!config) return NextResponse.json({ error: "unknown collection" }, { status: 404 });

  const rows = getDb().prepare(`SELECT * FROM ${config.table}`).all() as Record<string, unknown>[];
  return NextResponse.json(rows.map((row) => deserializeRecord(config, row)));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ collection: string }> },
) {
  if (!(await getSession())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const config = collections[(await params).collection];
  if (!config) return NextResponse.json({ error: "unknown collection" }, { status: 404 });

  const body = await req.json();
  const columns = config.fields.map((f) => f.key);
  const row = serializeRecord(config, body);

  getDb()
    .prepare(
      `INSERT INTO ${config.table} (${columns.join(", ")}) VALUES (${columns.map((c) => `@${c}`).join(", ")})`,
    )
    .run(row);

  return NextResponse.json({ ok: true }, { status: 201 });
}
