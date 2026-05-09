import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { openDatabase } from "@/source/database/connection";
import {
  createSourceRun,
  getAllSourceHealth,
  getHistory,
  getLatestObservations,
  insertRawSourceFile,
  updateSourceHealthSuccess,
  upsertObservation
} from "@/source/database/queries";
import { getSourceRegistryEntry } from "@/source/ingestion/source-registry";
import type { NormalizedObservation } from "@/source/types/observation";

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync(path.join(os.tmpdir(), "bond-yields-test-"));
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

function createTestDatabase() {
  return openDatabase(path.join(tempDir, "test.sqlite"));
}

function baseObservation(value: number, checksum: string): NormalizedObservation {
  const entry = getSourceRegistryEntry("bank-of-canada");
  return {
    sourceKey: "bank-of-canada",
    jurisdictionLabel: "Canada",
    publisherLabel: "Bank of Canada",
    datasetLabel: entry.datasetLabel,
    curveLabel: entry.curveLabel,
    instrumentScope: entry.instrumentScope,
    measureLabel: entry.measureLabel,
    maturityLabel: "ten years",
    maturityYears: 10,
    displayOrder: 100,
    observationDate: "2026-05-06",
    publicationDate: null,
    publishedValueText: value.toFixed(2),
    valuePercentPerYear: value,
    unit: entry.unit,
    compoundingConvention: null,
    dayCountConvention: null,
    officialSeriesKey: "BD.CDN.10YR.DQ.YLD",
    sourceRowChecksum: checksum,
    officialSourceLink: entry.officialSourcePage
  };
}

function createRunAndRawFile(db: ReturnType<typeof createTestDatabase>, checksum: string) {
  const entry = getSourceRegistryEntry("bank-of-canada");
  const sourceRunId = createSourceRun(db, entry, "2026-05-09T10:00:00.000Z", {
    mode: "latest"
  });
  const rawSourceFileId = insertRawSourceFile(db, {
    sourceRunId,
    sourceKey: entry.sourceKey,
    officialPublisherName: entry.officialPublisherName,
    officialSourceLink: entry.officialSourcePage,
    retrievedAtUtc: "2026-05-09T10:00:00.000Z",
    publisherLocalRetrievalTime: "2026-05-09, 06:00:00",
    filePath: "/tmp/raw.json",
    contentType: "application/json",
    byteLength: 100,
    checksum
  });
  return { sourceRunId, rawSourceFileId };
}

describe("SQLite storage", () => {
  it("initializes schema and stores source health", () => {
    const db = createTestDatabase();
    const entry = getSourceRegistryEntry("bank-of-canada");
    updateSourceHealthSuccess(db, entry, {
      sourceRunId: 1,
      retrievalTimeUtc: "2026-05-09T10:00:00.000Z",
      latestObservationDate: "2026-05-06",
      healthStatus: "current",
      stalenessStatus: "current",
      warningMessage: null
    });

    expect(getAllSourceHealth(db)).toHaveLength(1);
    db.close();
  });

  it("inserts observations idempotently and exposes latest and history rows", () => {
    const db = createTestDatabase();
    const { sourceRunId, rawSourceFileId } = createRunAndRawFile(db, "raw-one");
    const observation = baseObservation(3.15, "row-one");

    expect(upsertObservation(db, observation, sourceRunId, rawSourceFileId, "2026-05-09T10:00:00.000Z")).toEqual({
      inserted: true,
      revised: false
    });
    expect(upsertObservation(db, observation, sourceRunId, rawSourceFileId, "2026-05-09T10:01:00.000Z")).toEqual({
      inserted: false,
      revised: false
    });

    expect(getLatestObservations(db)).toHaveLength(1);
    expect(
      getHistory(db, {
        sourceKey: "bank-of-canada",
        maturityLabel: "ten years",
        startDate: "2026-01-01",
        endDate: "2026-12-31"
      })
    ).toHaveLength(1);
    db.close();
  });

  it("records a revision when an official value changes", () => {
    const db = createTestDatabase();
    const first = createRunAndRawFile(db, "raw-one");
    const second = createRunAndRawFile(db, "raw-two");

    upsertObservation(
      db,
      baseObservation(3.15, "row-one"),
      first.sourceRunId,
      first.rawSourceFileId,
      "2026-05-09T10:00:00.000Z"
    );
    const result = upsertObservation(
      db,
      baseObservation(3.16, "row-two"),
      second.sourceRunId,
      second.rawSourceFileId,
      "2026-05-09T11:00:00.000Z"
    );

    expect(result).toEqual({ inserted: false, revised: true });
    expect(getLatestObservations(db)[0]).toMatchObject({
      publishedValueText: "3.16",
      activeRevisionFlag: 1
    });
    db.close();
  });
});
