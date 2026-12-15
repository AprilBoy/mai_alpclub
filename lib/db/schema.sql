-- Schema for Альпклуб МАИ admin content DB (SQLite).
-- One table per lib/entities/*.ts collection. JSON-shaped fields (arrays/nested
-- objects) are stored as TEXT columns holding JSON — see lib/db/collections.ts
-- for which fields are JSON vs scalar. Applied idempotently by lib/db/client.ts.

CREATE TABLE IF NOT EXISTS news (
  id INTEGER PRIMARY KEY,
  date TEXT NOT NULL,
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  gallery TEXT,
  text TEXT NOT NULL,
  content TEXT NOT NULL,
  eventHref TEXT,
  eventLabel TEXT
);

-- events + eventDetails merged into one table (same id), per architecture note 04.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  dates TEXT NOT NULL,
  month TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  category TEXT NOT NULL,
  image TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT NOT NULL,
  fullDescription TEXT,
  duration TEXT,
  distance TEXT,
  maxAlt TEXT,
  plans TEXT,
  gear TEXT,
  requirements TEXT,
  transport TEXT,
  accommodation TEXT,
  gallery TEXT
);

CREATE TABLE IF NOT EXISTS calendar (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  start TEXT NOT NULL,
  end TEXT,
  href TEXT,
  note TEXT
);

CREATE TABLE IF NOT EXISTS team (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  grade TEXT NOT NULL,
  bio TEXT NOT NULL,
  fullBio TEXT NOT NULL,
  image TEXT NOT NULL,
  social TEXT,
  email TEXT,
  experience TEXT,
  specialization TEXT NOT NULL,
  achievements TEXT NOT NULL,
  gallery TEXT NOT NULL,
  teaches TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trainings (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  label TEXT NOT NULL,
  day TEXT NOT NULL,
  time TEXT NOT NULL,
  location TEXT NOT NULL,
  image TEXT NOT NULL,
  description TEXT NOT NULL,
  fullDescription TEXT,
  level TEXT,
  duration TEXT,
  frequency TEXT,
  gear TEXT,
  program TEXT,
  clubProvides TEXT
);

CREATE TABLE IF NOT EXISTS stories (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  authorRole TEXT NOT NULL,
  date TEXT NOT NULL,
  readTime TEXT NOT NULL,
  tag TEXT NOT NULL,
  image TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  body TEXT NOT NULL,
  gallery TEXT NOT NULL
);

-- Admin editors (session-based auth). Seeded manually via
-- `npm run admin:hash-password -- <password>`, then insert the row by hand
-- (or an ALTER later) — no self-serve signup for a 1–3 editor club.
CREATE TABLE IF NOT EXISTS admin_users (
  username TEXT PRIMARY KEY,
  password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
