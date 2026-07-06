"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { news, formatNewsDate, type NewsItem } from "@/lib/news";

const tagColors: Record<string, string> = {
  Сборы:        "#75b5d0",
  Соревнования: "#e0a483",
  Разряды:      "#9fd0a8",
  Клуб:         "rgba(255,255,255,0.55)",
};

export default function News() {
  return (
    <section
      id="news"
      className="section-pad"
      style={{ background: "linear-gradient(160deg, var(--c-navy) 0%, var(--c-navy-dark) 100%)" }}
    >
      <div style={{ maxWidth: "1320px", margin: "0 auto" }}>
        <p className="label" style={{ color: "rgba(117,181,208,0.7)", marginBottom: "12px" }}>
          Жизнь клуба
        </p>
        <h2
          className="display"
          style={{
            fontSize: "clamp(40px, 7vw, 88px)",
            color: "#fff",
            marginBottom: "56px",
          }}
        >
          Новости
        </h2>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {news.map((item) => (
            <NewsRow key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function NewsRow({ item }: { item: NewsItem }) {
  const inner = (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "clamp(110px, 14vw, 170px) 1fr",
        gap: "24px",
        padding: "28px 12px",
        borderBottom: "1px solid rgba(117,181,208,0.18)",
        margin: "0 -12px",
        transition: "background 0.2s ease",
        alignItems: "start",
      }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(117,181,208,0.07)")
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent")
      }
    >
      {/* Date + tag */}
      <div>
        <p
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "13px",
            fontWeight: 700,
            color: "var(--c-sky)",
            marginBottom: "6px",
            whiteSpace: "nowrap",
          }}
        >
          {formatNewsDate(item.date)}
        </p>
        <span
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "10px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: tagColors[item.tag] ?? "rgba(255,255,255,0.55)",
          }}
        >
          {item.tag}
        </span>
      </div>

      {/* Content */}
      <div>
        <h3
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "clamp(17px, 2vw, 21px)",
            fontWeight: 800,
            color: "#fff",
            lineHeight: 1.25,
            letterSpacing: "-0.01em",
            marginBottom: "8px",
            display: "flex",
            alignItems: "flex-start",
            gap: "8px",
          }}
        >
          {item.title}
          <ArrowUpRight
            size={16}
            style={{ color: "var(--c-sky)", flexShrink: 0, marginTop: "4px" }}
          />
        </h3>
        <p
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "15px",
            color: "rgba(255,255,255,0.6)",
            lineHeight: 1.6,
            maxWidth: "720px",
          }}
        >
          {item.text}
        </p>
      </div>
    </div>
  );

  return (
    <Link href={`/news/${item.id}`} style={{ textDecoration: "none" }}>
      {inner}
    </Link>
  );
}
