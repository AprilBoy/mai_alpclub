"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { asset } from "@/lib/shared/asset";

type NavItem = { label: string; href: string };

export default function HeaderClient({ navLinks }: { navLinks: NavItem[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setMobileOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    setActive(href);
    if (window.location.pathname === "/") {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.assign(`/${href}`);
    }
  };

  return (
    <>
      <header
        className="site-header"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          height: "var(--header-height)",
          paddingTop: "env(safe-area-inset-top)",
          display: "flex",
          alignItems: "center",
          backgroundColor: scrolled ? "rgba(27,69,121,0.96)" : undefined,
          backdropFilter: scrolled ? "blur(14px)" : "none",
          transition: "background-color 0.35s ease, backdrop-filter 0.35s ease",
          borderBottom: scrolled ? "1px solid rgba(117,181,208,0.15)" : "none",
        }}
      >
        <div
          style={{
            maxWidth: "1320px",
            margin: "0 auto",
            padding: "0 var(--gutter)",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link
            href="/"
            style={{ display: "flex", alignItems: "center", textDecoration: "none", flexShrink: 0 }}
          >
            <Image
              src={asset("/images/file.svg")}
              alt="Альпклуб МАИ"
              width={100}
              height={100}
              style={{ height: "100px", width: "auto", display: "block", flexShrink: 0 }}
              priority
            />
          </Link>

          <nav className="hidden lg:flex" style={{ alignItems: "center", gap: "36px" }}>
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                link={link}
                isActive={active === link.href}
                onClick={handleNavClick}
              />
            ))}
          </nav>

          <button
            className="flex lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "10px",
              minHeight: "44px",
              justifyContent: "center",
              flexDirection: "column",
              gap: "5px",
            }}
          >
            <Burger open={mobileOpen} />
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        id="mobile-menu"
        inert={!mobileOpen}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 90,
          background: "linear-gradient(160deg, #1b4579 0%, #2d6fa0 60%, #75b5d0 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "safe center",
          alignItems: "center",
          gap: "clamp(4px, 4svh, 32px)",
          padding:
            "calc(var(--header-height) + 8px) var(--gutter) calc(24px + env(safe-area-inset-bottom))",
          overscrollBehavior: "contain",
          boxShadow: "0 50vh 0 var(--c-sky)",
          overflowY: "auto",
          opacity: mobileOpen ? 1 : 0,
          pointerEvents: mobileOpen ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      >
        {navLinks.map((link) => (
          <button
            key={link.href}
            onClick={() => handleNavClick(link.href)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: active === link.href ? "#fff" : "rgba(255,255,255,0.6)",
              fontSize: "clamp(22px, 6vw, 36px)",
              minHeight: "44px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              transition: "color 0.2s ease",
              fontFamily: "var(--font-main)",
            }}
          >
            {link.label}
          </button>
        ))}
      </div>
    </>
  );
}

function NavLink({
  link,
  isActive,
  onClick,
}: {
  link: NavItem;
  isActive: boolean;
  onClick: (href: string) => void;
}) {
  return (
    <button
      onClick={() => onClick(link.href)}
      onMouseEnter={(e) => {
        if (!isActive) (e.currentTarget as HTMLButtonElement).style.opacity = "1";
      }}
      onMouseLeave={(e) => {
        if (!isActive) (e.currentTarget as HTMLButtonElement).style.opacity = "0.65";
      }}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "#fff",
        fontSize: "16px",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        fontFamily: "var(--font-main)",
        opacity: isActive ? 1 : 0.65,
        transition: "opacity 0.3s ease",
        lineHeight: 1,
        borderBottom: isActive ? "1px solid rgba(117,181,208,0.9)" : "1px solid transparent",
        paddingBottom: "2px",
      }}
    >
      {link.label}
    </button>
  );
}

function Burger({ open }: { open: boolean }) {
  const base: React.CSSProperties = {
    display: "block",
    width: "24px",
    height: "2px",
    backgroundColor: "#fff",
    borderRadius: "1px",
    transformOrigin: "center",
    transition: "transform 0.3s ease, opacity 0.3s ease",
  };
  return (
    <>
      <span style={{ ...base, transform: open ? "translateY(7px) rotate(45deg)" : "none" }} />
      <span style={{ ...base, opacity: open ? 0 : 1, transform: open ? "scaleX(0)" : "none" }} />
      <span style={{ ...base, transform: open ? "translateY(-7px) rotate(-45deg)" : "none" }} />
    </>
  );
}
