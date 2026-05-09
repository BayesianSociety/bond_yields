import "server-only";

import type { DatabaseSync } from "node:sqlite";

import { getDatabase } from "@/source/database/connection";
import {
  createSourceRun,
  insertRawSourceFile,
  updateSourceHealthFailure,
  updateSourceHealthSuccess,
  updateSourceRunFailure,
  updateSourceRunSuccess,
  upsertObservation
} from "@/source/database/queries";
import { runInTransaction } from "@/source/database/transactions";
import { buildBankOfCanadaUrl, getBankOfCanadaStaleness, getLatestObservationDate, normalizeBankOfCanadaRows, parseBankOfCanadaResponse } from "@/source/official-sources/bank-of-canada";
import type { IngestionRequest, IngestionResult, IngestionSourceResult } from "@/source/types/ingestion";
import type { SourceKey, SourceRegistryEntry } from "@/source/types/source";
import { getLiveSourceRegistryEntries, getSourceRegistryEntry } from "./source-registry";
import { acquireIngestionLock, releaseIngestionLock } from "./ingestion-lock";
import { fetchOfficialSource } from "./fetch-official-source";
import { checksumSha256, storeRawSource } from "./store-raw-source";
import { formatInTimeZone } from "@/source/normalization/date";
import { validateObservation } from "@/source/validation/validate-observation";

function sourceEntriesForRequest(request: IngestionRequest) {
  if (request.sourceKey) {
    return [getSourceRegistryEntry(request.sourceKey)];
  }
  return getLiveSourceRegistryEntries();
}

function buildSourceUrl(entry: SourceRegistryEntry, request: IngestionRequest) {
  if (entry.sourceKey !== "bank-of-canada") {
    throw new Error(`Live ingestion is not implemented for ${entry.sourceKey}.`);
  }

  return buildBankOfCanadaUrl(entry, {
    mode: request.mode,
    startDate: request.startDate,
    endDate: request.endDate
  });
}

function parseAndNormalize(entry: SourceRegistryEntry, body: Buffer) {
  if (entry.sourceKey !== "bank-of-canada") {
    throw new Error(`Parser is not implemented for ${entry.sourceKey}.`);
  }

  return normalizeBankOfCanadaRows(entry, parseBankOfCanadaResponse(body));
}

async function ingestSource(
  db: DatabaseSync,
  entry: SourceRegistryEntry,
  request: IngestionRequest,
  startedAtUtc: string
): Promise<IngestionSourceResult> {
  if (!entry.liveEnabled) {
    return {
      sourceKey: entry.sourceKey,
      status: "skipped",
      observationCount: 0,
      warningCount: 1,
      message: "Source adapter is registered but not implemented in this vertical slice."
    };
  }

  const sourceRunId = createSourceRun(db, entry, startedAtUtc, request);

  try {
    const url = buildSourceUrl(entry, request);
    const retrievedAt = new Date();
    const retrievedAtUtc = retrievedAt.toISOString();
    const officialResponse = await fetchOfficialSource(entry, url);
    const checksum = checksumSha256(officialResponse.body);
    const filePath = storeRawSource({
      sourceKey: entry.sourceKey,
      sourceRunId,
      retrievedAtUtc,
      body: officialResponse.body,
      extension: "json"
    });

    const rawSourceFileId = insertRawSourceFile(db, {
      sourceRunId,
      sourceKey: entry.sourceKey,
      officialPublisherName: entry.officialPublisherName,
      officialSourceLink: officialResponse.url,
      retrievedAtUtc,
      publisherLocalRetrievalTime: formatInTimeZone(retrievedAt, entry.publisherTimeZone),
      filePath,
      contentType: officialResponse.contentType,
      byteLength: officialResponse.body.byteLength,
      checksum
    });

    const observations = parseAndNormalize(entry, officialResponse.body);
    for (const observation of observations) {
      validateObservation(observation);
    }

    runInTransaction(db, () => {
      for (const observation of observations) {
        upsertObservation(db, observation, sourceRunId, rawSourceFileId, retrievedAtUtc);
      }
    });

    const latestObservationDate = getLatestObservationDate(observations);
    const staleness = getBankOfCanadaStaleness(latestObservationDate);

    updateSourceRunSuccess(db, sourceRunId, {
      finishedAtUtc: new Date().toISOString(),
      contentType: officialResponse.contentType,
      byteLength: officialResponse.body.byteLength,
      checksum,
      rawSourceFilePath: filePath,
      observationCount: observations.length,
      warningCount: 0
    });

    updateSourceHealthSuccess(db, entry, {
      sourceRunId,
      retrievalTimeUtc: retrievedAtUtc,
      latestObservationDate,
      healthStatus: staleness.healthStatus,
      stalenessStatus: staleness.stalenessStatus,
      warningMessage: null
    });

    return {
      sourceKey: entry.sourceKey,
      status: "succeeded",
      observationCount: observations.length,
      warningCount: 0
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown ingestion failure.";
    const finishedAtUtc = new Date().toISOString();
    updateSourceRunFailure(db, sourceRunId, finishedAtUtc, "ingestion_failure", message);
    updateSourceHealthFailure(db, entry, {
      sourceRunId,
      attemptedAtUtc: finishedAtUtc,
      failureMessage: message
    });

    return {
      sourceKey: entry.sourceKey,
      status: "failed",
      observationCount: 0,
      warningCount: 1,
      message
    };
  }
}

export async function runIngestion(
  request: IngestionRequest,
  options: { db?: DatabaseSync; owner?: string } = {}
): Promise<IngestionResult> {
  const db = options.db ?? getDatabase();
  const owner = options.owner ?? `ingestion-${crypto.randomUUID()}`;
  const startedAtUtc = new Date().toISOString();

  if (!acquireIngestionLock(db, owner)) {
    throw new Error("Another ingestion run is already active.");
  }

  try {
    const entries = sourceEntriesForRequest(request);
    const results: IngestionSourceResult[] = [];

    for (const entry of entries) {
      results.push(await ingestSource(db, entry, request, startedAtUtc));
    }

    return {
      startedAtUtc,
      finishedAtUtc: new Date().toISOString(),
      mode: request.mode,
      results
    };
  } finally {
    releaseIngestionLock(db, owner);
  }
}

export function isSourceKey(value: string): value is SourceKey {
  return [
    "bank-of-canada",
    "united-states-treasury",
    "european-central-bank",
    "bank-of-england",
    "ministry-of-finance-japan",
    "reserve-bank-of-australia"
  ].includes(value);
}
