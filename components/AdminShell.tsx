"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { collectionList } from "@/lib/db/collections";
import LogoutButton from "@/app/admin/(protected)/LogoutButton";

export default function AdminShell({
  children,
  username,
}: {
  children: ReactNode;
  username: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="admin-layout">
      <nav
        className="admin-nav"
        aria-label="Админка"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setOpen(false);
        }}
      >
        <Link href="/admin" className="admin-nav-brand">
          <span className="label">Альпклуб МАИ</span>
          <span className="admin-nav-brand-title">Админка</span>
        </Link>
        <button
          type="button"
          className="admin-menu-toggle"
          aria-expanded={open}
          aria-controls="admin-sections admin-account"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
          {open ? "Закрыть" : "Меню"}
        </button>
        <div id="admin-sections" className="admin-nav-links">
          {collectionList.map((c) => (
            <Link key={c.slug} href={`/admin/${c.slug}`} className="admin-nav-link">
              {c.label}
            </Link>
          ))}
          <Link href="/admin/settings" className="admin-nav-link">
            Настройки сайта
          </Link>
        </div>
        <div id="admin-account" className="admin-nav-user">
          <span>{username}</span>
          <LogoutButton />
          <Link href="/" className="admin-nav-link">
            На сайт
          </Link>
        </div>
      </nav>
      <main className="admin-main">
        <div className="admin-panel">{children}</div>
      </main>
    </div>
  );
}
