import type { IngestionMode, SourceKey } from "./source";

export type IngestionRequest = {
  mode: IngestionMode;
  sourceKey?: SourceKey;
  startDate?: string;
  endDate?: string;
};

export type IngestionSourceResult = {
  sourceKey: SourceKey;
  status: "succeeded" | "failed" | "skipped";
  observationCount: number;
  warningCount: number;
  message?: string;
};

export type IngestionResult = {
  startedAtUtc: string;
  finishedAtUtc: string;
  mode: IngestionMode;
  results: IngestionSourceResult[];
};
