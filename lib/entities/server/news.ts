import "server-only";
import { isHiddenSectionLink, type HomeSection } from "@/lib/entities/homeSections";
import { getDb } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { deserializeRecord } from "@/lib/db/serialize";
import type { NewsItem } from "@/lib/entities/news";

const config = collections.news;

function publicNews(row: Record<string, unknown>, sections: HomeSection[]) {
  const item = deserializeRecord(config, row) as unknown as NewsItem;
  if (isHiddenSectionLink(item.eventHref, sections)) {
    delete item.eventHref;
    delete item.eventLabel;
  }
  return item;
}

export function getAllNews(sections: HomeSection[]): NewsItem[] {
  const rows = getDb().prepare(`SELECT * FROM ${config.table} ORDER BY date DESC`).all() as Record<
    string,
    unknown
  >[];
  return rows.map((row) => publicNews(row, sections));
}

export function getNews(id: number, sections: HomeSection[]): NewsItem | null {
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id) as
    Record<string, unknown> | undefined;
  return row ? publicNews(row, sections) : null;
}
