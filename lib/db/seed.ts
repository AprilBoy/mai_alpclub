// One-off bootstrap: npm run db:seed
// Copies the original hardcoded content (lib/db/seed-data/*.ts) into the SQLite
// tables. The live app reads from the DB now (lib/entities/*.ts), not from this
// data — so this script is NOT idempotent-safe to casually re-run: doing so
// would overwrite every live edit made through /admin back to these seed
// values. Refuses to run if any table already has rows; pass --force to
// override (e.g. to reset a dev DB back to the original demo content).
import { getDb } from "./client";
import { collections, type CollectionConfig } from "./collections";
import { serializeRecord } from "./serialize";
import { seedNews } from "./seed-data/news";
import { seedEvents } from "./seed-data/events";
import { seedEventDetails } from "./seed-data/eventDetails";
import { seedCalendarEntries } from "./seed-data/calendar";
import { seedTeam } from "./seed-data/team";
import { seedTrainings } from "./seed-data/trainings";
import { seedStories } from "./seed-data/stories";
import type Database from "better-sqlite3";

function insertAll(db: Database.Database, config: CollectionConfig, rows: object[]) {
  const typedRows = rows as Record<string, unknown>[];
  const columns = config.fields.map((f) => f.key);
  const stmt = db.prepare(
    `INSERT OR REPLACE INTO ${config.table} (${columns.join(", ")}) VALUES (${columns.map((c) => `@${c}`).join(", ")})`,
  );
  for (const row of typedRows) {
    stmt.run(serializeRecord(config, row));
  }
  console.log(`  ${config.table}: ${rows.length} rows`);
}

function hasExistingData(db: Database.Database): boolean {
  return Object.values(collections).some((config) => {
    const { n } = db.prepare(`SELECT COUNT(*) AS n FROM ${config.table}`).get() as { n: number };
    return n > 0;
  });
}

function run() {
  const db = getDb();

  if (hasExistingData(db) && !process.argv.includes("--force")) {
    console.error(
      "Tables already have data — refusing to overwrite live admin edits.\n" +
        "Pass --force to reset back to the original seed content anyway:\n" +
        "  npm run db:seed -- --force",
    );
    process.exit(1);
  }

  console.log("Seeding from lib/db/seed-data/*.ts:");
  insertAll(db, collections.news, seedNews);
  insertAll(db, collections.calendar, seedCalendarEntries);
  insertAll(db, collections.team, seedTeam);
  insertAll(db, collections.trainings, seedTrainings);
  insertAll(db, collections.stories, seedStories);

  // events + eventDetails share an id — merged into one row per architecture note 04.
  const mergedEvents = seedEvents.map((event) => ({
    ...event,
    ...(seedEventDetails[event.id] ?? {}),
  }));
  insertAll(db, collections.events, mergedEvents);

  console.log("Done.");
}

run();
