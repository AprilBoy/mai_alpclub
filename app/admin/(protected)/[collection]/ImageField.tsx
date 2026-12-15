"use client";

import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";

export default function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (path: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);

    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });

    setUploading(false);
    if (!res.ok) {
      setError("Не удалось загрузить изображение");
      return;
    }
    const { path } = (await res.json()) as { path: string };
    onChange(path);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) void upload(file);
  }

  return (
    <div className="admin-field">
      <span className="label">{label}</span>
      <div
        className={`admin-dropzone${dragOver ? " admin-dropzone-active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        {value ? (
          <Image
            src={value}
            alt=""
            width={96}
            height={96}
            className="admin-dropzone-preview"
            unoptimized
          />
        ) : (
          <span className="admin-dropzone-placeholder">Нет изображения</span>
        )}
        <span className="admin-dropzone-hint">
          {uploading ? "Загрузка…" : "Перетащите файл сюда или нажмите, чтобы выбрать"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = "";
          }}
        />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/images/..."
        className="admin-dropzone-path"
      />
      {error && <p className="admin-error">{error}</p>}
    </div>
  );
}
