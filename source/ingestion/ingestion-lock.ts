import "server-only";

import type { DatabaseSync } from "node:sqlite";

const LOCK_NAME = "official-source-ingestion";

export function acquireIngestionLock(db: DatabaseSync, owner: string, now = new Date()) {
  const nowIso = now.toISOString();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();

  db.prepare("DELETE FROM ingestion_locks WHERE lock_name = ? AND expires_at_utc < ?").run(
    LOCK_NAME,
    nowIso
  );

  try {
    db.prepare(
      `
        INSERT INTO ingestion_locks (lock_name, lock_owner, acquired_at_utc, expires_at_utc)
        VALUES (?, ?, ?, ?)
      `
    ).run(LOCK_NAME, owner, nowIso, expiresAt);
    return true;
  } catch {
    return false;
  }
}

export function releaseIngestionLock(db: DatabaseSync, owner: string) {
  db.prepare("DELETE FROM ingestion_locks WHERE lock_name = ? AND lock_owner = ?").run(
    LOCK_NAME,
    owner
  );
}
