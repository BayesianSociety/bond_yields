import "server-only";

import type { DatabaseSync } from "node:sqlite";

import type { NormalizedObservation } from "@/source/types/observation";
import type { SourceRegistryEntry } from "@/source/types/source";

type Row = Record<string, unknown>;

function lastInsertId(db: DatabaseSync) {
  const row = db.prepare("SELECT last_insert_rowid() AS id").get() as { id: number | bigint };
  return Number(row.id);
}

function getText(value: unknown) {
  return typeof value === "string" ? value : null;
}

function getNumber(value: unknown) {
  return typeof value === "number" ? value : value === null ? null : Number(value);
}

export function observationKey(observation: NormalizedObservation) {
  return [
    observation.sourceKey,
    observation.officialSeriesKey ?? "no-series-key",
    observation.observationDate,
    observation.measureLabel,
    observation.maturityLabel
  ].join("|");
}

export function createSourceRun(
  db: DatabaseSync,
  entry: SourceRegistryEntry,
  startedAtUtc: string,
  requestParameters: Record<string, unknown>
) {
  db.prepare(
    `
      INSERT INTO source_runs (
        source_key,
        official_publisher_name,
        dataset_label,
        parser_name,
        parser_version,
        started_at_utc,
        status,
        official_source_link,
        request_method,
        request_parameters
      )
      VALUES (?, ?, ?, ?, ?, ?, 'running', ?, 'GET', ?)
    `
  ).run(
    entry.sourceKey,
    entry.officialPublisherName,
    entry.datasetLabel,
    entry.parserName,
    entry.parserVersion,
    startedAtUtc,
    entry.officialSourcePage,
    JSON.stringify(requestParameters)
  );

  return lastInsertId(db);
}

export function updateSourceRunSuccess(
  db: DatabaseSync,
  sourceRunId: number,
  values: {
    finishedAtUtc: string;
    contentType: string | null;
    byteLength: number;
    checksum: string;
    rawSourceFilePath: string;
    observationCount: number;
    warningCount: number;
  }
) {
  db.prepare(
    `
      UPDATE source_runs
      SET finished_at_utc = ?,
          status = 'succeeded',
          retrieved_content_type = ?,
          retrieved_content_byte_length = ?,
          retrieved_content_checksum = ?,
          raw_source_file_path = ?,
          observation_count = ?,
          warning_count = ?
      WHERE id = ?
    `
  ).run(
    values.finishedAtUtc,
    values.contentType,
    values.byteLength,
    values.checksum,
    values.rawSourceFilePath,
    values.observationCount,
    values.warningCount,
    sourceRunId
  );
}

export function updateSourceRunFailure(
  db: DatabaseSync,
  sourceRunId: number,
  finishedAtUtc: string,
  failureCategory: string,
  failureMessage: string
) {
  db.prepare(
    `
      UPDATE source_runs
      SET finished_at_utc = ?,
          status = 'failed',
          failure_category = ?,
          failure_message = ?
      WHERE id = ?
    `
  ).run(finishedAtUtc, failureCategory, failureMessage, sourceRunId);
}

export function insertRawSourceFile(
  db: DatabaseSync,
  values: {
    sourceRunId: number;
    sourceKey: string;
    officialPublisherName: string;
    officialSourceLink: string;
    retrievedAtUtc: string;
    publisherLocalRetrievalTime: string;
    filePath: string;
    contentType: string | null;
    byteLength: number;
    checksum: string;
  }
) {
  db.prepare(
    `
      INSERT INTO raw_source_files (
        source_run_id,
        source_key,
        official_publisher_name,
        official_source_link,
        retrieved_at_utc,
        publisher_local_retrieval_time,
        file_path,
        content_type,
        byte_length,
        checksum_sha256
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  ).run(
    values.sourceRunId,
    values.sourceKey,
    values.officialPublisherName,
    values.officialSourceLink,
    values.retrievedAtUtc,
    values.publisherLocalRetrievalTime,
    values.filePath,
    values.contentType,
    values.byteLength,
    values.checksum
  );

  return lastInsertId(db);
}

export function upsertObservation(
  db: DatabaseSync,
  observation: NormalizedObservation,
  sourceRunId: number,
  rawSourceFileId: number,
  seenAtUtc: string
) {
  const key = observationKey(observation);
  const existing = db
    .prepare(
      `
        SELECT id,
               source_run_id,
               published_value_text,
               value_percent_per_year,
               source_row_checksum
        FROM observations
        WHERE observation_key = ?
      `
    )
    .get(key) as Row | undefined;

  if (!existing) {
    db.prepare(
      `
        INSERT INTO observations (
          observation_key,
          source_key,
          jurisdiction_label,
          publisher_label,
          dataset_label,
          curve_label,
          instrument_scope,
          measure_label,
          maturity_label,
          maturity_years,
          display_order,
          observation_date,
          publication_date,
          published_value_text,
          value_percent_per_year,
          unit,
          compounding_convention,
          day_count_convention,
          official_series_key,
          source_run_id,
          raw_source_file_id,
          source_row_checksum,
          official_source_link,
          first_seen_at_utc,
          last_seen_at_utc,
          active_revision_flag
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
      `
    ).run(
      key,
      observation.sourceKey,
      observation.jurisdictionLabel,
      observation.publisherLabel,
      observation.datasetLabel,
      observation.curveLabel,
      observation.instrumentScope,
      observation.measureLabel,
      observation.maturityLabel,
      observation.maturityYears,
      observation.displayOrder,
      observation.observationDate,
      observation.publicationDate,
      observation.publishedValueText,
      observation.valuePercentPerYear,
      observation.unit,
      observation.compoundingConvention,
      observation.dayCountConvention,
      observation.officialSeriesKey,
      sourceRunId,
      rawSourceFileId,
      observation.sourceRowChecksum,
      observation.officialSourceLink,
      seenAtUtc,
      seenAtUtc
    );
    return { inserted: true, revised: false };
  }

  const previousValueText = getText(existing.published_value_text);
  const previousValueNumber = getNumber(existing.value_percent_per_year);
  const valueChanged =
    previousValueText !== observation.publishedValueText ||
    previousValueNumber !== observation.valuePercentPerYear;

  if (valueChanged) {
    db.prepare(
      `
        INSERT INTO observation_revisions (
          observation_id,
          previous_source_run_id,
          new_source_run_id,
          previous_published_value_text,
          new_published_value_text,
          previous_value_percent_per_year,
          new_value_percent_per_year,
          revision_detected_at_utc,
          revision_reason
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
    ).run(
      Number(existing.id),
      Number(existing.source_run_id),
      sourceRunId,
      previousValueText,
      observation.publishedValueText,
      previousValueNumber,
      observation.valuePercentPerYear,
      seenAtUtc,
      "Official source published a changed value for the same observation key."
    );
  }

  db.prepare(
    `
      UPDATE observations
      SET publication_date = ?,
          published_value_text = ?,
          value_percent_per_year = ?,
          source_run_id = ?,
          raw_source_file_id = ?,
          source_row_checksum = ?,
          official_source_link = ?,
          last_seen_at_utc = ?,
          active_revision_flag = CASE WHEN ? THEN 1 ELSE active_revision_flag END
      WHERE id = ?
    `
  ).run(
    observation.publicationDate,
    observation.publishedValueText,
    observation.valuePercentPerYear,
    sourceRunId,
    rawSourceFileId,
    observation.sourceRowChecksum,
    observation.officialSourceLink,
    seenAtUtc,
    valueChanged ? 1 : 0,
    Number(existing.id)
  );

  return { inserted: false, revised: valueChanged };
}

export function updateSourceHealthSuccess(
  db: DatabaseSync,
  entry: SourceRegistryEntry,
  values: {
    sourceRunId: number;
    retrievalTimeUtc: string;
    latestObservationDate: string | null;
    healthStatus: string;
    stalenessStatus: string;
    warningMessage: string | null;
  }
) {
  db.prepare(
    `
      INSERT INTO source_health (
        source_key,
        official_publisher_name,
        last_successful_source_run_id,
        last_attempted_source_run_id,
        last_successful_retrieval_time,
        last_attempted_retrieval_time,
        latest_official_observation_date,
        expected_latest_observation_date,
        health_status,
        staleness_status,
        last_warning_message,
        last_failure_message
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, NULL)
      ON CONFLICT(source_key) DO UPDATE SET
        official_publisher_name = excluded.official_publisher_name,
        last_successful_source_run_id = excluded.last_successful_source_run_id,
        last_attempted_source_run_id = excluded.last_attempted_source_run_id,
        last_successful_retrieval_time = excluded.last_successful_retrieval_time,
        last_attempted_retrieval_time = excluded.last_attempted_retrieval_time,
        latest_official_observation_date = excluded.latest_official_observation_date,
        health_status = excluded.health_status,
        staleness_status = excluded.staleness_status,
        last_warning_message = excluded.last_warning_message,
        last_failure_message = NULL
    `
  ).run(
    entry.sourceKey,
    entry.officialPublisherName,
    values.sourceRunId,
    values.sourceRunId,
    values.retrievalTimeUtc,
    values.retrievalTimeUtc,
    values.latestObservationDate,
    values.healthStatus,
    values.stalenessStatus,
    values.warningMessage
  );
}

export function updateSourceHealthFailure(
  db: DatabaseSync,
  entry: SourceRegistryEntry,
  values: {
    sourceRunId: number;
    attemptedAtUtc: string;
    failureMessage: string;
  }
) {
  db.prepare(
    `
      INSERT INTO source_health (
        source_key,
        official_publisher_name,
        last_attempted_source_run_id,
        last_attempted_retrieval_time,
        health_status,
        staleness_status,
        last_failure_message
      )
      VALUES (?, ?, ?, ?, 'failed', 'failed', ?)
      ON CONFLICT(source_key) DO UPDATE SET
        official_publisher_name = excluded.official_publisher_name,
        last_attempted_source_run_id = excluded.last_attempted_source_run_id,
        last_attempted_retrieval_time = excluded.last_attempted_retrieval_time,
        health_status = 'failed',
        staleness_status = 'failed',
        last_failure_message = excluded.last_failure_message
    `
  ).run(
    entry.sourceKey,
    entry.officialPublisherName,
    values.sourceRunId,
    values.attemptedAtUtc,
    values.failureMessage
  );
}

export function getAllSourceHealth(db: DatabaseSync) {
  return db
    .prepare(
      `
        SELECT source_key AS sourceKey,
               official_publisher_name AS officialPublisherName,
               last_successful_source_run_id AS lastSuccessfulSourceRunId,
               last_attempted_source_run_id AS lastAttemptedSourceRunId,
               last_successful_retrieval_time AS lastSuccessfulRetrievalTime,
               last_attempted_retrieval_time AS lastAttemptedRetrievalTime,
               latest_official_observation_date AS latestOfficialObservationDate,
               expected_latest_observation_date AS expectedLatestObservationDate,
               health_status AS healthStatus,
               staleness_status AS stalenessStatus,
               last_warning_message AS lastWarningMessage,
               last_failure_message AS lastFailureMessage
        FROM source_health
        ORDER BY source_key
      `
    )
    .all() as Row[];
}

export function getLatestObservations(db: DatabaseSync) {
  return db
    .prepare(
      `
        WITH ranked AS (
          SELECT observations.*,
                 raw_source_files.checksum_sha256 AS raw_source_checksum,
                 raw_source_files.retrieved_at_utc AS retrieved_at_utc,
                 source_runs.parser_name AS parser_name,
                 source_runs.parser_version AS parser_version,
                 source_health.health_status AS source_health_status,
                 source_health.staleness_status AS staleness_status,
                 ROW_NUMBER() OVER (
                   PARTITION BY observations.source_key, observations.maturity_label
                   ORDER BY observations.observation_date DESC, observations.id DESC
                 ) AS row_rank
          FROM observations
          JOIN raw_source_files ON raw_source_files.id = observations.raw_source_file_id
          JOIN source_runs ON source_runs.id = observations.source_run_id
          LEFT JOIN source_health ON source_health.source_key = observations.source_key
        )
        SELECT id AS observationId,
               source_key AS sourceKey,
               jurisdiction_label AS jurisdictionLabel,
               publisher_label AS publisherLabel,
               dataset_label AS datasetLabel,
               curve_label AS curveLabel,
               instrument_scope AS instrumentScope,
               measure_label AS measureLabel,
               maturity_label AS maturityLabel,
               maturity_years AS maturityYears,
               display_order AS displayOrder,
               observation_date AS observationDate,
               publication_date AS publicationDate,
               published_value_text AS publishedValueText,
               value_percent_per_year AS valuePercentPerYear,
               unit,
               compounding_convention AS compoundingConvention,
               day_count_convention AS dayCountConvention,
               official_series_key AS officialSeriesKey,
               source_row_checksum AS sourceRowChecksum,
               official_source_link AS officialSourceLink,
               first_seen_at_utc AS firstSeenAt,
               last_seen_at_utc AS lastSeenAt,
               active_revision_flag AS activeRevisionFlag,
               source_run_id AS sourceRunId,
               raw_source_file_id AS rawSourceFileId,
               raw_source_checksum AS rawSourceChecksum,
               retrieved_at_utc AS retrievedAtUtc,
               parser_name AS parserName,
               parser_version AS parserVersion,
               COALESCE(source_health_status, 'missing') AS sourceHealthStatus,
               COALESCE(staleness_status, 'missing') AS stalenessStatus
        FROM ranked
        WHERE row_rank = 1
        ORDER BY source_key, display_order
      `
    )
    .all() as Row[];
}

export function getHistory(
  db: DatabaseSync,
  values: { sourceKey: string; maturityLabel: string; startDate: string; endDate: string }
) {
  return db
    .prepare(
      `
        SELECT observation_date AS observationDate,
               published_value_text AS publishedValueText,
               value_percent_per_year AS valuePercentPerYear,
               maturity_label AS maturityLabel,
               measure_label AS measureLabel,
               source_key AS sourceKey
        FROM observations
        WHERE source_key = ?
          AND maturity_label = ?
          AND observation_date >= ?
          AND observation_date <= ?
        ORDER BY observation_date ASC
      `
    )
    .all(values.sourceKey, values.maturityLabel, values.startDate, values.endDate) as Row[];
}

export function getRecentRevisions(db: DatabaseSync, limit = 20) {
  return db
    .prepare(
      `
        SELECT observation_revisions.id,
               observations.source_key AS sourceKey,
               observations.jurisdiction_label AS jurisdictionLabel,
               observations.maturity_label AS maturityLabel,
               observations.observation_date AS observationDate,
               observation_revisions.previous_published_value_text AS previousPublishedValueText,
               observation_revisions.new_published_value_text AS newPublishedValueText,
               observation_revisions.revision_detected_at_utc AS revisionDetectedAtUtc,
               observation_revisions.revision_reason AS revisionReason
        FROM observation_revisions
        JOIN observations ON observations.id = observation_revisions.observation_id
        ORDER BY observation_revisions.revision_detected_at_utc DESC
        LIMIT ?
      `
    )
    .all(limit) as Row[];
}

export function getLastSuccessfulIngestion(db: DatabaseSync) {
  return db
    .prepare(
      `
        SELECT MAX(last_successful_retrieval_time) AS lastSuccessfulRetrievalTime
        FROM source_health
      `
    )
    .get() as { lastSuccessfulRetrievalTime: string | null };
}
