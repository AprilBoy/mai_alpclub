export type NewsTag = "Сборы" | "Соревнования" | "Разряды" | "Клуб";

export interface NewsItem {
  id: number;
  date: string; // ISO yyyy-mm-dd
  tag: NewsTag;
  title: string;
  gallery?: string[];
  text: string;
  /** полный текст новости — HTML из редактора в админке */
  content: string;
  /** связанное мероприятие */
  eventHref?: string;
  eventLabel?: string;
}

const monthsGen = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

/** "2026-07-04" -> "4 июля 2026" */
export function formatNewsDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${monthsGen[m - 1]} ${y}`;
}

export type NewsPreview = Pick<NewsItem, "id" | "date" | "tag" | "title" | "text">;

export interface NewsFeed {
  items: NewsPreview[];
  hasMore: boolean;
}
