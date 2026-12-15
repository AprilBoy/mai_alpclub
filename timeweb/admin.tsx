import { createRoot } from "react-dom/client";
import AdminShell from "@/components/AdminShell";
import LoginPage from "@/app/admin/login/page";
import CollectionForm from "@/app/admin/(protected)/[collection]/CollectionForm";
import DeleteButton from "@/app/admin/(protected)/[collection]/DeleteButton";
import SettingsForm from "@/app/admin/(protected)/settings/SettingsForm";
import { collections, collectionList, refLabelKey } from "@/lib/db/collections";
import type { HomeSection } from "@/lib/entities/homeSections";
import type { RefOptions } from "@/lib/db/server/refOptions";

type Feedback = { message: string; error: boolean };

async function saveSettings(_previous: Feedback, form: FormData): Promise<Feedback> {
  try {
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: String(form.get("sections")),
    });
    if (response.ok) return { message: "Настройки сохранены.", error: false };
    if (response.status === 401) return { message: "Войдите в админку снова.", error: true };
  } catch {
    return { message: "Проверьте соединение и повторите попытку.", error: true };
  }
  return { message: "Не удалось сохранить настройки.", error: true };
}

const {
  username,
  page,
  id,
  sections,
  records,
  counts,
  refOptions,
}: {
  username: string;
  page: string;
  id: string | null;
  sections: HomeSection[];
  records: Record<string, unknown>[];
  counts: Record<string, number>;
  refOptions: RefOptions;
} = JSON.parse(document.getElementById("page-data")!.textContent!);

function AdminPage() {
  if (page === "settings")
    return (
      <>
        <h1 className="display" style={{ fontSize: 24, marginBottom: 20 }}>
          Настройки сайта
        </h1>
        <SettingsForm initialSections={sections} saveSettings={saveSettings} />
      </>
    );
  if (!page)
    return (
      <>
        <span className="label">Обзор</span>
        <h1 className="display" style={{ fontSize: 26, margin: "8px 0 20px" }}>
          Разделы
        </h1>
        <div className="admin-card-grid">
          {collectionList.map(({ slug, label }) => (
            <a key={slug} href={`/admin/${slug}`} className="admin-stat-card card-hover">
              <span className="admin-stat-label">{label}</span>
              <span className="admin-stat-n">{counts[slug]}</span>
            </a>
          ))}
        </div>
      </>
    );

  const config = collections[page];
  const titleKey = refLabelKey(config);
  const create = id === "new";
  return (
    <>
      <span className="label">{config.label}</span>
      <h1 className="display" style={{ fontSize: 24, margin: "4px 0 20px" }}>
        {create ? "Новая запись" : (id ?? "Записи")}
      </h1>
      {id === null ? (
        <>
          <a className="btn-solid" style={{ marginBottom: 20 }} href={`/admin/${page}/new`}>
            + Добавить
          </a>
          <ul className="admin-list">
            {records.map((record) => (
              <li key={String(record.id)} className="admin-list-item">
                <a href={`/admin/${page}/${encodeURIComponent(String(record.id))}`}>
                  {String(record[titleKey] ?? record.id)}
                </a>
                <DeleteButton slug={page} id={String(record.id)} />
              </li>
            ))}
          </ul>
          {!records.length && <p>Пока пусто.</p>}
        </>
      ) : (
        <CollectionForm
          config={config}
          mode={create ? "create" : "edit"}
          initial={records[0]}
          refOptions={refOptions}
        />
      )}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <div className="admin-shell">
    {page === "login" ? (
      <LoginPage />
    ) : (
      <AdminShell username={username}>
        <AdminPage />
      </AdminShell>
    )}
  </div>,
);
