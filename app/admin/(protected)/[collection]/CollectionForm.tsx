"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { isJsonFieldKind, type CollectionConfig } from "@/lib/db/collections";
import type { RefOptions } from "@/lib/db/server/refOptions";
import ImageField from "./ImageField";
import GalleryField from "./GalleryField";
import RichTextField from "./RichTextField";

export default function CollectionForm({
  config,
  initial,
  mode,
  refOptions,
}: {
  config: CollectionConfig;
  initial?: Record<string, unknown>;
  mode: "create" | "edit";
  refOptions?: RefOptions;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() => {
    const v: Record<string, string> = {};
    for (const f of config.fields) {
      const raw = initial?.[f.key];
      if (f.kind === "string-list") {
        v[f.key] = Array.isArray(raw) ? raw.map(String).join("\n") : "";
      } else if (isJsonFieldKind(f.kind)) {
        v[f.key] = JSON.stringify(raw ?? [], null, 2);
      } else {
        v[f.key] = String(raw ?? "");
      }
    }
    return v;
  });
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const body: Record<string, unknown> = {};
    for (const f of config.fields) {
      if (f.kind === "string-list") {
        body[f.key] = values[f.key]
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
      } else if (isJsonFieldKind(f.kind)) {
        try {
          body[f.key] = values[f.key].trim() ? JSON.parse(values[f.key]) : [];
        } catch {
          setError(`Поле «${f.label}» — невалидный JSON`);
          return;
        }
      } else if (f.kind === "number") {
        body[f.key] = values[f.key] === "" ? undefined : Number(values[f.key]);
      } else {
        body[f.key] = values[f.key] === "" ? undefined : values[f.key];
      }
    }

    const url =
      mode === "create" ? `/api/admin/${config.slug}` : `/api/admin/${config.slug}/${initial?.id}`;
    const res = await fetch(url, {
      method: mode === "create" ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      setError("Не удалось сохранить");
      return;
    }
    router.push(`/admin/${config.slug}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="admin-form">
      {config.fields.map((f) => {
        if (f.key === "id" && (mode === "edit" || config.idKind === "integer")) {
          return (
            <div key={f.key} className="admin-field">
              <span className="label">{f.label}</span>
              <input
                value={values[f.key]}
                disabled
                placeholder={mode === "create" ? "Назначится автоматически" : undefined}
              />
            </div>
          );
        }

        if (f.kind === "select") {
          return (
            <div key={f.key} className="admin-field">
              <span className="label">{f.label}</span>
              <select
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              >
                <option value="" disabled>
                  —
                </option>
                {f.options?.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (f.kind === "reference") {
          const options = refOptions?.[f.key] ?? [];
          return (
            <div key={f.key} className="admin-field">
              <span className="label">{f.label}</span>
              <select
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              >
                <option value="">—</option>
                {options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (f.kind === "image") {
          return (
            <ImageField
              key={f.key}
              label={f.label}
              value={values[f.key]}
              onChange={(path) => setValues((v) => ({ ...v, [f.key]: path }))}
            />
          );
        }

        if (f.kind === "image-list" || f.kind === "gallery") {
          return (
            <GalleryField
              key={f.key}
              label={f.label}
              value={values[f.key]}
              withCaption={f.kind === "gallery"}
              onChange={(json) => setValues((v) => ({ ...v, [f.key]: json }))}
            />
          );
        }

        if (f.kind === "richtext") {
          return (
            <RichTextField
              key={f.key}
              label={f.label}
              value={values[f.key]}
              onChange={(html) => setValues((v) => ({ ...v, [f.key]: html }))}
            />
          );
        }

        if (f.kind === "string-list") {
          return (
            <div key={f.key} className="admin-field">
              <span className="label">{f.label}</span>
              <textarea
                rows={5}
                placeholder="Каждый пункт — с новой строки"
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              />
              <span className="admin-field-hint">Каждая строка — отдельный пункт списка</span>
            </div>
          );
        }

        if (f.kind === "textarea" || f.kind === "json") {
          return (
            <div key={f.key} className="admin-field">
              <span className="label">{f.label}</span>
              <textarea
                rows={f.kind === "json" ? 8 : 4}
                data-json={f.kind === "json"}
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              />
            </div>
          );
        }

        // free text with suggestions (e.g. news tags) — native <datalist>, pick
        // an existing value or type a new one, no separate "manage tags" UI needed
        const listId = f.options ? `${config.slug}-${f.key}-options` : undefined;
        return (
          <div key={f.key} className="admin-field">
            <span className="label">{f.label}</span>
            <input
              type={f.kind === "number" ? "number" : f.kind === "date" ? "date" : "text"}
              value={values[f.key]}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              list={listId}
            />
            {f.options && (
              <datalist id={listId}>
                {f.options.map((o) => (
                  <option key={o} value={o} />
                ))}
              </datalist>
            )}
          </div>
        );
      })}
      {error && <p className="admin-error">{error}</p>}
      <button type="submit" className="btn-solid" style={{ alignSelf: "flex-start" }}>
        Сохранить
      </button>
    </form>
  );
}
