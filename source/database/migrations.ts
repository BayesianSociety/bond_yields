import "server-only";

import type { DatabaseSync } from "node:sqlite";

export function runMigrations(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS source_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_key TEXT NOT NULL,
      official_publisher_name TEXT NOT NULL,
      dataset_label TEXT NOT NULL,
      parser_name TEXT NOT NULL,
      parser_version TEXT NOT NULL,
      started_at_utc TEXT NOT NULL,
      finished_at_utc TEXT,
      status TEXT NOT NULL,
      failure_category TEXT,
      failure_message TEXT,
      official_source_link TEXT NOT NULL,
      request_method TEXT NOT NULL,
      request_parameters TEXT NOT NULL,
      retrieved_content_type TEXT,
      retrieved_content_byte_length INTEGER,
      retrieved_content_checksum TEXT,
      raw_source_file_path TEXT,
      observation_count INTEGER NOT NULL DEFAULT 0,
      warning_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS raw_source_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_run_id INTEGER NOT NULL REFERENCES source_runs(id) ON DELETE CASCADE,
      source_key TEXT NOT NULL,
      official_publisher_name TEXT NOT NULL,
      official_source_link TEXT NOT NULL,
      retrieved_at_utc TEXT NOT NULL,
      publisher_local_retrieval_time TEXT NOT NULL,
      file_path TEXT NOT NULL,
      content_type TEXT,
      byte_length INTEGER NOT NULL,
      checksum_sha256 TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observation_key TEXT NOT NULL UNIQUE,
      source_key TEXT NOT NULL,
      jurisdiction_label TEXT NOT NULL,
      publisher_label TEXT NOT NULL,
      dataset_label TEXT NOT NULL,
      curve_label TEXT NOT NULL,
      instrument_scope TEXT NOT NULL,
      measure_label TEXT NOT NULL,
      maturity_label TEXT NOT NULL,
      maturity_years REAL,
      display_order INTEGER NOT NULL,
      observation_date TEXT NOT NULL,
      publication_date TEXT,
      published_value_text TEXT,
      value_percent_per_year REAL,
      unit TEXT NOT NULL,
      compounding_convention TEXT,
      day_count_convention TEXT,
      official_series_key TEXT,
      source_run_id INTEGER NOT NULL REFERENCES source_runs(id),
      raw_source_file_id INTEGER NOT NULL REFERENCES raw_source_files(id),
      source_row_checksum TEXT NOT NULL,
      official_source_link TEXT NOT NULL,
      first_seen_at_utc TEXT NOT NULL,
      last_seen_at_utc TEXT NOT NULL,
      active_revision_flag INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS observation_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observation_id INTEGER NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
      previous_source_run_id INTEGER NOT NULL,
      new_source_run_id INTEGER NOT NULL,
      previous_published_value_text TEXT,
      new_published_value_text TEXT,
      previous_value_percent_per_year REAL,
      new_value_percent_per_year REAL,
      revision_detected_at_utc TEXT NOT NULL,
      revision_reason TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS source_health (
      source_key TEXT PRIMARY KEY,
      official_publisher_name TEXT NOT NULL,
      last_successful_source_run_id INTEGER,
      last_attempted_source_run_id INTEGER,
      last_successful_retrieval_time TEXT,
      last_attempted_retrieval_time TEXT,
      latest_official_observation_date TEXT,
      expected_latest_observation_date TEXT,
      health_status TEXT NOT NULL,
      staleness_status TEXT NOT NULL,
      last_warning_message TEXT,
      last_failure_message TEXT
    );

    CREATE TABLE IF NOT EXISTS ingestion_locks (
      lock_name TEXT PRIMARY KEY,
      lock_owner TEXT NOT NULL,
      acquired_at_utc TEXT NOT NULL,
      expires_at_utc TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_observations_latest
      ON observations (source_key, official_series_key, observation_date DESC);

    CREATE INDEX IF NOT EXISTS idx_observations_history
      ON observations (source_key, maturity_label, observation_date);

    CREATE INDEX IF NOT EXISTS idx_revisions_recent
      ON observation_revisions (revision_detected_at_utc DESC);
  `);
}
