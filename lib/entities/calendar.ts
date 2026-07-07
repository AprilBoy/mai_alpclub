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

export const calendarEntries: CalendarEntry[] = [
  {
    id: "bezengi-2026",
    title: "Безенги — учебный лагерь",
    type: "сборы",
    start: "2026-07-01",
    end: "2026-07-14",
    href: "/events/5",
  },
  {
    id: "lecture-altitude-2026",
    title: "Открытая лекция: подготовка к высоте",
    type: "клуб",
    start: "2026-07-09",
    note: "ДС МАИ, аудитория при скалодроме, 19:30",
  },
  {
    id: "elbrus-2026",
    title: "Эльбрус — Западная вершина",
    type: "сборы",
    start: "2026-07-15",
    end: "2026-07-28",
    href: "/events/1",
  },
  {
    id: "rock-starts-2026",
    title: "Клубные скальные старты",
    type: "соревнования",
    start: "2026-07-19",
    note: "Скалодром ДС МАИ, регистрация у тренера",
  },
  {
    id: "crimea-2026",
    title: "Скальный лагерь Крым",
    type: "сборы",
    start: "2026-08-05",
    end: "2026-08-18",
    href: "/events/2",
  },
  {
    id: "fan-2026",
    title: "Фанские горы",
    type: "сборы",
    start: "2026-08-10",
    end: "2026-08-25",
    href: "/events/3",
  },
  {
    id: "cross-2026",
    title: "Кросс альпинистов МАИ",
    type: "соревнования",
    start: "2026-09-06",
    note: "Парк Покровское-Стрешнево, старт в 11:00",
  },
  {
    id: "dombai-2026",
    title: "Домбай — скальный марафон",
    type: "сборы",
    start: "2026-09-12",
    end: "2026-09-20",
    href: "/events/6",
  },
  {
    id: "season-open-2026",
    title: "День клуба — встреча сезона",
    type: "клуб",
    start: "2026-09-24",
    note: "Разбор летних сборов, планы на зиму, чай",
  },
  {
    id: "ebc-2026",
    title: "Гималаи — Базовый лагерь Эвереста",
    type: "сборы",
    start: "2026-10-03",
    end: "2026-10-20",
    href: "/events/7",
  },
  {
    id: "ice-2027",
    title: "Ледолазание в Приэльбрусье",
    type: "сборы",
    start: "2027-01-20",
    end: "2027-01-28",
    href: "/events/4",
  },
  {
    id: "winter-hike-2027",
    title: "Кавказ — Зимний поход",
    type: "сборы",
    start: "2027-02-10",
    end: "2027-02-17",
    href: "/events/8",
  },
];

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

export function entriesOnDay(iso: string): CalendarEntry[] {
  return calendarEntries.filter((e) => e.start <= iso && iso <= (e.end ?? e.start));
}

export function entriesInMonth(year: number, month: number): CalendarEntry[] {
  const first = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const last = `${year}-${String(month + 1).padStart(2, "0")}-31`;
  return calendarEntries.filter((e) => e.start <= last && (e.end ?? e.start) >= first);
}
