import "server-only";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db/client";
import {
  defaultHomeSections,
  parseHomeSections,
  type HomeSection,
} from "@/lib/entities/homeSections";

export function getHomeSections() {
  const row = getDb()
    .prepare("SELECT value FROM site_settings WHERE key = 'home_sections'")
    .get() as { value: string } | undefined;
  if (!row) return defaultHomeSections;
  const sections = parseHomeSections(row.value);
  if (!sections) throw new Error("Повреждены настройки разделов сайта");
  return sections;
}

export function requirePublicSection(id: HomeSection["id"]) {
  const sections = getHomeSections();
  if (!sections.some((section) => section.id === id && section.enabled)) notFound();
  return sections;
}

export function saveHomeSections(sections: HomeSection[]) {
  getDb()
    .prepare(
      "INSERT INTO site_settings (key, value) VALUES ('home_sections', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run(JSON.stringify(sections));
}
