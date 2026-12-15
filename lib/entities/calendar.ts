export type CalendarEntryType = "сборы" | "соревнования" | "клуб";

export interface CalendarEntry {
  id: string;
  title: string;
  type: CalendarEntryType;
  /** ISO yyyy-mm-dd */
  start: string;
  /** ISO yyyy-mm-dd, включительно; для однодневных не указывается */
  end?: string;
  href?: string;
  note?: string;
}

export const calendarEntryTypeMeta: Record<CalendarEntryType, { label: string; color: string }> = {
  сборы: { label: "Сборы и выезды", color: "#1b4579" },
  соревнования: { label: "Соревнования", color: "#b85433" },
  клуб: { label: "Клубные даты", color: "#75b5d0" },
};

export const monthNames = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

const monthNamesGenitive = [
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

/** "2026-07-15" -> "15 июля" ; диапазон -> "15–28 июля" или "5 августа — 18 сентября" */
export function formatEntryDates(entry: CalendarEntry): string {
  const [, sm, sd] = entry.start.split("-").map(Number);
  if (!entry.end || entry.end === entry.start) return `${sd} ${monthNamesGenitive[sm - 1]}`;
  const [, em, ed] = entry.end.split("-").map(Number);
  if (sm === em) return `${sd}–${ed} ${monthNamesGenitive[sm - 1]}`;
  return `${sd} ${monthNamesGenitive[sm - 1]} — ${ed} ${monthNamesGenitive[em - 1]}`;
}

/** "2026-07-15" -> "15 июля 2026" */
export function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${monthNamesGenitive[m - 1]} ${y}`;
}

export function entriesOnDay(entries: CalendarEntry[], iso: string): CalendarEntry[] {
  return entries.filter((e) => e.start <= iso && iso <= (e.end ?? e.start));
}

export function entriesInMonth(
  entries: CalendarEntry[],
  year: number,
  month: number,
): CalendarEntry[] {
  const first = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const last = `${year}-${String(month + 1).padStart(2, "0")}-31`;
  return entries.filter((e) => e.start <= last && (e.end ?? e.start) >= first);
}
