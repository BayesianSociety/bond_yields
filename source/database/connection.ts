import "server-only";

import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { initializeDatabase } from "./initialize";

let database: DatabaseSync | null = null;

export function getDefaultDatabasePath() {
  return process.env.BOND_YIELDS_DB_PATH ?? path.join(process.cwd(), "data", "bond-yields.sqlite");
}

export function openDatabase(databasePath = getDefaultDatabasePath()) {
  const directory = path.dirname(databasePath);
  if (!existsSync(directory)) {
    mkdirSync(directory, { recursive: true });
  }

  const db = new DatabaseSync(databasePath);
  initializeDatabase(db);
  return db;
}

export function getDatabase() {
  if (!database) {
    database = openDatabase();
  }
  return database;
}

export function closeDatabaseForTests() {
  if (database) {
    database.close();
    database = null;
  }
}
