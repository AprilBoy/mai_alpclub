"use client";

import { useRouter } from "next/navigation";

export default function DeleteButton({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();

  async function onClick() {
    if (!confirm("Удалить запись?")) return;
    await fetch(`/api/admin/${slug}/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button type="button" onClick={onClick} className="admin-delete-link">
      Удалить
    </button>
  );
}
