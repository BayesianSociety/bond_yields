import "server-only";

import type { DatabaseSync } from "node:sqlite";
import { runMigrations } from "./migrations";

export function initializeDatabase(db: DatabaseSync) {
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  runMigrations(db);
}
