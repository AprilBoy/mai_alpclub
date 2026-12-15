"use client";

import Link from "next/link";
import { ChevronLeft, ArrowUpRight } from "lucide-react";
import { formatNewsDate, type NewsItem } from "@/lib/entities/news";
import { asset } from "@/lib/shared/asset";

const tagColors: Record<string, string> = {
  Сборы: "#75b5d0",
  Соревнования: "#e0a483",
  Разряды: "#9fd0a8",
  Клуб: "rgba(255,255,255,0.55)",
};

export default function NewsDetailClient({
  item,
  allNews,
}: {
  item: NewsItem;
  allNews: NewsItem[];
}) {
  const others = allNews.filter((n) => n.id !== item.id).slice(0, 3);
  const hasGallery = !!item.gallery && item.gallery.length > 0;

  return (
    <>
      {/* ── Hero band ── */}
      <section
        style={{
          background: "linear-gradient(160deg, var(--c-navy) 0%, var(--c-navy-dark) 100%)",
          padding: "160px var(--gutter) 72px",
        }}
      >
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>
          <Link
            href="/#news"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontFamily: "var(--font-main)",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.6)",
              textDecoration: "none",
              marginBottom: "40px",
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#fff")}
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.6)")
            }
          >
            <ChevronLeft size={14} />
            Все новости
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              marginBottom: "20px",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-main)",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: tagColors[item.tag] ?? "rgba(255,255,255,0.55)",
              }}
            >
              {item.tag}
            </span>
            <span
              style={{
                fontFamily: "var(--font-main)",
                fontSize: "13px",
                fontWeight: 600,
                color: "rgba(255,255,255,0.5)",
              }}
            >
              {formatNewsDate(item.date)}
            </span>
          </div>

          <h1
            className="display"
            style={{
              fontSize: "clamp(36px, 6vw, 72px)",
              color: "#fff",
            }}
          >
            {item.title}
          </h1>
        </div>
      </section>

      {/* ── Body ── */}
      <section style={{ backgroundColor: "#fff", padding: "72px var(--gutter) 96px" }}>
        <div style={{ maxWidth: hasGallery ? "1320px" : "860px", margin: "0 auto" }}>
          <div
            style={
              hasGallery
                ? {
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 560px), 1fr))",
                    gap: "56px",
                    alignItems: "start",
                  }
                : undefined
            }
          >
            <div>
              <div className="news-content" dangerouslySetInnerHTML={{ __html: item.content }} />

              {item.eventHref && (
                <Link
                  href={item.eventHref}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    marginTop: "12px",
                    padding: "18px 28px",
                    backgroundColor: "var(--c-surface-1)",
                    borderLeft: "4px solid var(--c-sky)",
                    textDecoration: "none",
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                      "var(--c-surface-2)")
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                      "var(--c-surface-1)")
                  }
                >
                  <span
                    style={{
                      fontFamily: "var(--font-main)",
                      fontSize: "14px",
                      fontWeight: 800,
                      color: "var(--c-navy)",
                    }}
                  >
                    {item.eventLabel ?? "Смотреть мероприятие"}
                  </span>
                  <ArrowUpRight size={16} style={{ color: "var(--c-sky)" }} />
                </Link>
              )}
            </div>

            {hasGallery && (
              <div style={{ columnCount: 2, columnGap: "16px" }}>
                {item.gallery!.map((src, i) => (
                  <div
                    key={src + i}
                    style={{
                      position: "relative",
                      breakInside: "avoid",
                      marginBottom: "16px",
                      backgroundColor: "var(--c-surface-2)",
                      transition: "transform 0.3s ease",
                      transformOrigin: "center",
                      boxShadow: "0 0 0 rgba(0,0,0,0)",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.transform = "scale(1.5)";
                      el.style.zIndex = "2";
                      el.style.boxShadow = "0 16px 40px rgba(18,47,85,0.25)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.transform = "scale(1)";
                      el.style.zIndex = "0";
                      el.style.boxShadow = "0 0 0 rgba(0,0,0,0)";
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(src)} alt="" style={{ width: "100%", display: "block" }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Other news ── */}
      {others.length > 0 && (
        <section
          style={{ backgroundColor: "var(--c-surface-1)", padding: "64px var(--gutter) 80px" }}
        >
          <div style={{ maxWidth: "860px", margin: "0 auto" }}>
            <p className="label" style={{ marginBottom: "28px" }}>
              Другие новости
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {others.map((n) => (
                <Link
                  key={n.id}
                  href={`/news/${n.id}`}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: "20px",
                    backgroundColor: "#fff",
                    padding: "20px 24px",
                    textDecoration: "none",
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                      "var(--c-surface-2)")
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#fff")
                  }
                >
                  <span
                    style={{
                      fontFamily: "var(--font-main)",
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "var(--c-navy)",
                      lineHeight: 1.4,
                    }}
                  >
                    {n.title}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-main)",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--c-muted)",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {formatNewsDate(n.date)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
