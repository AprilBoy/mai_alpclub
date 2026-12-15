import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { createSession, destroySession, verifyPassword } from "@/lib/admin/session";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const row = getDb()
    .prepare("SELECT password_hash FROM admin_users WHERE username = ?")
    .get(username) as { password_hash: string } | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    return NextResponse.json({ error: "invalid credentials" }, { status: 401 });
  }

  await createSession(username);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await destroySession();
  return NextResponse.json({ ok: true });
}
