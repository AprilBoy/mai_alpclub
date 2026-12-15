"use client";

import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";

interface GalleryItem {
  src: string;
  caption?: string;
}

function parseItems(value: string): GalleryItem[] {
  try {
    const parsed = JSON.parse(value || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.map((it) => (typeof it === "string" ? { src: it } : (it as GalleryItem)));
  } catch {
    return [];
  }
}

export default function GalleryField({
  label,
  value,
  withCaption,
  onChange,
}: {
  label: string;
  value: string;
  withCaption: boolean;
  onChange: (json: string) => void;
}) {
  const items = parseItems(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);

  function emit(next: GalleryItem[]) {
    const serialized = withCaption ? next : next.map((it) => it.src);
    onChange(JSON.stringify(serialized, null, 2));
  }

  async function addFiles(files: FileList) {
    setUploading(true);
    const uploaded: GalleryItem[] = [];
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      if (res.ok) {
        const { path } = (await res.json()) as { path: string };
        uploaded.push({ src: path });
      }
    }
    setUploading(false);
    emit([...items, ...uploaded]);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
  }

  return (
    <div className="admin-field">
      <span className="label">{label}</span>
      <div className="admin-gallery-grid">
        {items.map((it, i) => (
          <div key={i} className="admin-gallery-item">
            <Image
              src={it.src}
              alt=""
              width={96}
              height={96}
              className="admin-dropzone-preview"
              unoptimized
            />
            {withCaption && (
              <input
                type="text"
                placeholder="Подпись"
                value={it.caption ?? ""}
                onChange={(e) =>
                  emit(
                    items.map((row, idx) =>
                      idx === i ? { ...row, caption: e.target.value } : row,
                    ),
                  )
                }
                className="admin-gallery-caption"
              />
            )}
            <button
              type="button"
              className="admin-delete-link"
              onClick={() => emit(items.filter((_, idx) => idx !== i))}
            >
              Удалить
            </button>
          </div>
        ))}
        <div
          className={`admin-dropzone admin-gallery-add${dragOver ? " admin-dropzone-active" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <span className="admin-dropzone-placeholder">{uploading ? "…" : "+ Добавить"}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) void addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}
