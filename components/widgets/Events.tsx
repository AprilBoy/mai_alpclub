"use client";

import Link from "next/link";
import { asset } from "@/lib/shared/asset";
import { categoryColors, type Event } from "@/lib/entities/events";

export default function Events({ events }: { events: Event[] }) {
  const upcoming = events.slice(0, 4);

  return (
    <section id="events" className="section-pad" style={{ backgroundColor: "var(--c-surface-1)" }}>
      <div style={{ maxWidth: "1320px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: "56px",
          }}
        >
          <div>
            <p className="label" style={{ marginBottom: "10px" }}>
              Ближайшие
            </p>
            <h2
              className="display"
              style={{ fontSize: "clamp(32px, 9vw, 88px)", color: "var(--c-navy)" }}
            >
              Мероприятия
            </h2>
          </div>
          <Link
            href="/events"
            className="hidden md:inline-flex"
            style={{
              fontFamily: "var(--font-main)",
              fontSize: "13px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: "var(--c-navy)",
              textDecoration: "none",
              borderBottom: "1.5px solid var(--c-sky)",
              paddingBottom: "2px",
              opacity: 0.8,
              transition: "opacity 0.2s ease",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = "0.4")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = "0.8")}
          >
            Все мероприятия →
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 520px), 1fr))",
            gap: "24px",
          }}
        >
          {upcoming.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>

        <div className="flex md:hidden" style={{ justifyContent: "center", marginTop: "40px" }}>
          <Link
            href="/events"
            style={{
              fontFamily: "var(--font-main)",
              fontSize: "13px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: "var(--c-navy)",
              textDecoration: "none",
              borderBottom: "1.5px solid var(--c-sky)",
              paddingBottom: "2px",
            }}
          >
            Все мероприятия →
          </Link>
        </div>
      </div>
    </section>
  );
}

function EventCard({ event }: { event: Event }) {
  return (
    <Link
      href={`/events/${event.id}`}
      className="card-hover"
      style={{ cursor: "pointer", overflow: "hidden", textDecoration: "none", display: "block" }}
    >
      {/* Image */}
      <div style={{ position: "relative", height: "300px", overflow: "hidden" }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundImage: `url(${asset(event.image)})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundColor: "var(--c-surface-2)",
            transition: "transform 0.55s ease",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLDivElement).style.transform = "scale(1.04)")
          }
          onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.transform = "scale(1)")}
        />
      </div>

      {/* Body */}
      <div style={{ backgroundColor: "#fff", padding: "28px 28px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: "14px" }}>
          <span
            style={{
              backgroundColor: categoryColors[event.category] ?? "var(--c-navy)",
              color: "#fff",
              fontFamily: "var(--font-main)",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              padding: "3px 10px",
              borderRadius: "3px",
            }}
          >
            {event.category} · {event.difficulty}
          </span>
        </div>

        <h3
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "22px",
            fontWeight: 800,
            color: "var(--c-navy)",
            lineHeight: 1.15,
            marginBottom: "14px",
            letterSpacing: "-0.01em",
          }}
        >
          {event.title}
        </h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "24px" }}>
          {[
            { icon: "📅", text: event.dates },
            { icon: "📍", text: event.location },
          ].map(({ icon, text }) => (
            <span
              key={text}
              style={{
                fontFamily: "var(--font-main)",
                fontSize: "13px",
                color: "var(--c-muted)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "12px" }}>{icon}</span>
              {text}
            </span>
          ))}
        </div>

        <span
          className="btn-outline"
          style={{ width: "100%", textDecoration: "none", textAlign: "center", display: "block" }}
        >
          Подробнее
        </span>
      </div>
    </Link>
  );
}
