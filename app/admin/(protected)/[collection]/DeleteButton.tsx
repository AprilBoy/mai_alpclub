"use client";

import { useRouter } from "next/navigation";

export default function DeleteButton({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();

  async function onClick() {
    const message =
      slug === "news"
        ? "Удалить новость? Загруженные фото, которые больше нигде не используются, тоже будут удалены."
        : "Удалить запись?";
    if (!confirm(message)) return;
    await fetch(`/api/admin/${slug}/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button type="button" onClick={onClick} className="admin-delete-link">
      Удалить
    </button>
  );
}
