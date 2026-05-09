import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { openDatabase } from "@/source/database/connection";
import { acquireIngestionLock, releaseIngestionLock } from "@/source/ingestion/ingestion-lock";

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync(path.join(os.tmpdir(), "bond-yields-lock-test-"));
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

describe("ingestion lock", () => {
  it("prevents overlapping ingestion runs and allows release", () => {
    const db = openDatabase(path.join(tempDir, "test.sqlite"));
    expect(acquireIngestionLock(db, "owner-one")).toBe(true);
    expect(acquireIngestionLock(db, "owner-two")).toBe(false);
    releaseIngestionLock(db, "owner-one");
    expect(acquireIngestionLock(db, "owner-two")).toBe(true);
    db.close();
  });
});
