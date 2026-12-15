"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      setError("Неверный логин или пароль");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="admin-login">
      <form onSubmit={onSubmit} className="admin-panel admin-login-panel">
        <span className="label">Альпклуб МАИ</span>
        <h1
          className="display"
          style={{ fontSize: 28, color: "var(--c-navy)", margin: "8px 0 24px" }}
        >
          Вход в админку
        </h1>
        <div className="admin-field">
          <span className="label">Логин</span>
          <input
            aria-label="Логин"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
        </div>
        <div className="admin-field">
          <span className="label">Пароль</span>
          <input
            aria-label="Пароль"
            autoComplete="current-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="admin-error">{error}</p>}
        <button type="submit" className="btn-solid" style={{ width: "100%" }}>
          Войти
        </button>
      </form>
    </main>
  );
}
