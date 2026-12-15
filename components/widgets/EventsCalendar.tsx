"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import {
  calendarEntryTypeMeta,
  entriesOnDay,
  entriesInMonth,
  formatEntryDates,
  formatDay,
  monthNames,
  type CalendarEntry,
} from "@/lib/entities/calendar";

const WEEKDAYS = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];

function iso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function EventsCalendar({ entries }: { entries: CalendarEntry[] }) {
  /* Границы навигации — по данным календаря */
  const [MIN_MONTH, MAX_MONTH] = useMemo<[[number, number], [number, number]]>(() => {
    const firstEntry = entries.reduce((a, b) => (a.start < b.start ? a : b));
    const lastEntry = entries.reduce((a, b) => ((a.end ?? a.start) > (b.end ?? b.start) ? a : b));
    return [
      [Number(firstEntry.start.slice(0, 4)), Number(firstEntry.start.slice(5, 7)) - 1],
      [
        Number((lastEntry.end ?? lastEntry.start).slice(0, 4)),
        Number((lastEntry.end ?? lastEntry.start).slice(5, 7)) - 1,
      ],
    ];
  }, [entries]);

  // Детерминированный месяц для SSR — месяц первого события;
  // после монтирования переключаемся на текущий, если он в пределах данных.
  const [[year, month], setMonth] = useState<[number, number]>(MIN_MONTH);
  const [today, setToday] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  // Текущая дата известна только в браузере: SSR рендерит детерминированный
  // месяц, после монтирования один раз корректируем на «сегодня» — иначе
  // hydration mismatch.
  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    setToday(iso(y, m, now.getDate()));
    if (
      (y > MIN_MONTH[0] || (y === MIN_MONTH[0] && m >= MIN_MONTH[1])) &&
      (y < MAX_MONTH[0] || (y === MAX_MONTH[0] && m <= MAX_MONTH[1]))
    ) {
      setMonth([y, m]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount only
  }, []);

  const canPrev = year > MIN_MONTH[0] || (year === MIN_MONTH[0] && month > MIN_MONTH[1]);
  const canNext = year < MAX_MONTH[0] || (year === MAX_MONTH[0] && month < MAX_MONTH[1]);

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setMonth([d.getFullYear(), d.getMonth()]);
    setSelected(null);
  };

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // пн = 0

  const monthEntries = useMemo(() => entriesInMonth(entries, year, month), [entries, year, month]);
  const selectedEntries = selected ? entriesOnDay(entries, selected) : null;

  return (
    <section id="calendar" className="section-pad" style={{ backgroundColor: "#fff" }}>
      <div style={{ maxWidth: "1320px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "24px",
            marginBottom: "40px",
          }}
        >
          <div>
            <p className="label" style={{ marginBottom: "12px" }}>
              Расписание клуба
            </p>
            <h2
              className="display"
              style={{ fontSize: "clamp(36px, 5vw, 72px)", color: "var(--c-navy)" }}
            >
              Календарь
            </h2>
          </div>

          {/* Month switcher */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <MonthArrow dir="prev" disabled={!canPrev} onClick={() => shiftMonth(-1)} />
            <span
              style={{
                fontFamily: "var(--font-main)",
                fontSize: "clamp(18px, 2.2vw, 24px)",
                fontWeight: 900,
                color: "var(--c-navy)",
                letterSpacing: "-0.01em",
                minWidth: "170px",
                textAlign: "center",
              }}
            >
              {monthNames[month]} {year}
            </span>
            <MonthArrow dir="next" disabled={!canNext} onClick={() => shiftMonth(1)} />
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: "48px",
            alignItems: "start",
          }}
        >
          {/* ── Grid ── */}
          <div>
            {/* Weekday header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                marginBottom: "8px",
              }}
            >
              {WEEKDAYS.map((d, i) => (
                <span
                  key={d}
                  className="label"
                  style={{
                    textAlign: "center",
                    color: i >= 5 ? "var(--c-sky)" : "var(--c-muted)",
                  }}
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Day tiles */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "1px",
                backgroundColor: "var(--c-surface-2)",
                border: "1px solid var(--c-surface-2)",
              }}
            >
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div
                  key={`pad-${i}`}
                  style={{ backgroundColor: "#fff", minHeight: "clamp(48px, 6vw, 76px)" }}
                />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const date = iso(year, month, day);
                return (
                  <DayCell
                    key={date}
                    day={day}
                    date={date}
                    entries={entriesOnDay(entries, date)}
                    isToday={date === today}
                    isSelected={date === selected}
                    onSelect={() => setSelected((cur) => (cur === date ? null : date))}
                  />
                );
              })}
              {/* добиваем последнюю неделю до конца строки */}
              {Array.from({ length: (7 - ((firstWeekday + daysInMonth) % 7)) % 7 }).map((_, i) => (
                <div
                  key={`tail-${i}`}
                  style={{ backgroundColor: "#fff", minHeight: "clamp(48px, 6vw, 76px)" }}
                />
              ))}
            </div>

            {/* Legend */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "20px",
                marginTop: "20px",
              }}
            >
              {Object.values(calendarEntryTypeMeta).map(({ label, color }) => (
                <span
                  key={label}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    fontFamily: "var(--font-main)",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "var(--c-muted)",
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: color,
                      flexShrink: 0,
                    }}
                  />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* ── Day / month panel ── */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: "16px",
                marginBottom: "20px",
              }}
            >
              <p className="label">{selected ? formatDay(selected) : "В этом месяце"}</p>
              {selected && (
                <button
                  onClick={() => setSelected(null)}
                  style={{
                    fontFamily: "var(--font-main)",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--c-sky)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Весь месяц
                </button>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {(selectedEntries ?? monthEntries).map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
              {(selectedEntries ?? monthEntries).length === 0 && (
                <p
                  style={{
                    fontFamily: "var(--font-main)",
                    fontSize: "15px",
                    color: "var(--c-muted)",
                    lineHeight: 1.6,
                    padding: "24px 0",
                  }}
                >
                  {selected
                    ? "На этот день ничего не запланировано — загляните в выделенные дни."
                    : "В этом месяце пока пусто — полистайте соседние месяцы."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Sub-components ──────────────────────────────────── */

function MonthArrow({
  dir,
  disabled,
  onClick,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Предыдущий месяц" : "Следующий месяц"}
      style={{
        width: "44px",
        height: "44px",
        borderRadius: "50%",
        border: "2px solid var(--c-navy)",
        backgroundColor: "transparent",
        color: "var(--c-navy)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.25 : 1,
        transition: "background 0.2s ease, color 0.2s ease",
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        const el = e.currentTarget as HTMLButtonElement;
        el.style.backgroundColor = "var(--c-navy)";
        el.style.color = "#fff";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement;
        el.style.backgroundColor = "transparent";
        el.style.color = "var(--c-navy)";
      }}
    >
      <Icon size={18} />
    </button>
  );
}

function DayCell({
  day,
  date,
  entries,
  isToday,
  isSelected,
  onSelect,
}: {
  day: number;
  date: string;
  entries: CalendarEntry[];
  isToday: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const hasEntries = entries.length > 0;
  // тонировка дня — по первому событию (сборы красят диапазон целиком)
  const tint = hasEntries ? `${calendarEntryTypeMeta[entries[0].type].color}1a` : "#fff";
  const dotTypes = Array.from(new Set(entries.map((e) => e.type)));

  const inner = (
    <>
      <span
        style={{
          fontFamily: "var(--font-main)",
          fontSize: "clamp(12px, 1.4vw, 14px)",
          fontWeight: hasEntries ? 800 : 500,
          color: isSelected ? "#fff" : hasEntries ? "var(--c-navy)" : "var(--c-muted)",
        }}
      >
        {day}
      </span>
      {hasEntries && (
        <span style={{ display: "flex", gap: "3px" }}>
          {dotTypes.map((t) => (
            <span
              key={t}
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                backgroundColor: isSelected ? "#fff" : calendarEntryTypeMeta[t].color,
              }}
            />
          ))}
        </span>
      )}
    </>
  );

  const baseStyle: React.CSSProperties = {
    minHeight: "clamp(48px, 6vw, 76px)",
    padding: "8px 10px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: isSelected ? "var(--c-navy)" : tint,
    boxShadow: isToday && !isSelected ? "inset 0 0 0 2px var(--c-sky)" : undefined,
    transition: "background 0.15s ease",
  };

  if (!hasEntries) {
    return <div style={baseStyle}>{inner}</div>;
  }

  return (
    <button
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={`${formatDay(date)}: ${entries.map((e) => e.title).join(", ")}`}
      style={{
        ...baseStyle,
        border: "none",
        cursor: "pointer",
        font: "inherit",
        textAlign: "left",
      }}
      onMouseEnter={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLButtonElement).style.backgroundColor =
            `${calendarEntryTypeMeta[entries[0].type].color}33`;
      }}
      onMouseLeave={(e) => {
        if (!isSelected) (e.currentTarget as HTMLButtonElement).style.backgroundColor = tint;
      }}
    >
      {inner}
    </button>
  );
}

function EntryCard({ entry }: { entry: CalendarEntry }) {
  const meta = calendarEntryTypeMeta[entry.type];

  const body = (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
        <span
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            backgroundColor: meta.color,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--c-muted)",
          }}
        >
          {meta.label} · {formatEntryDates(entry)}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "16px",
            fontWeight: 800,
            color: "var(--c-navy)",
            lineHeight: 1.3,
            letterSpacing: "-0.01em",
          }}
        >
          {entry.title}
        </p>
        {entry.href && (
          <ArrowUpRight
            size={16}
            style={{ color: "var(--c-sky)", flexShrink: 0, marginTop: "2px" }}
          />
        )}
      </div>
      {entry.note && (
        <p
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "13px",
            color: "var(--c-muted)",
            lineHeight: 1.5,
            marginTop: "6px",
          }}
        >
          {entry.note}
        </p>
      )}
    </>
  );

  const cardStyle: React.CSSProperties = {
    display: "block",
    backgroundColor: "var(--c-surface-1)",
    padding: "20px 24px",
    textDecoration: "none",
    transition: "background 0.2s ease",
  };

  if (entry.href) {
    return (
      <Link
        href={entry.href}
        style={cardStyle}
        onMouseEnter={(e) =>
          ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "var(--c-surface-2)")
        }
        onMouseLeave={(e) =>
          ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "var(--c-surface-1)")
        }
      >
        {body}
      </Link>
    );
  }
  return <div style={cardStyle}>{body}</div>;
}
