import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getSession } from "@/lib/admin/session";
import AdminShell from "@/components/AdminShell";

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const username = await getSession();
  if (!username) redirect("/admin/login");

  return <AdminShell username={username}>{children}</AdminShell>;
}
