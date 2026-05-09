import type { SourceKey } from "./source";

export type NormalizedObservation = {
  sourceKey: SourceKey;
  jurisdictionLabel: string;
  publisherLabel: string;
  datasetLabel: string;
  curveLabel: string;
  instrumentScope: string;
  measureLabel: string;
  maturityLabel: string;
  maturityYears: number | null;
  displayOrder: number;
  observationDate: string;
  publicationDate: string | null;
  publishedValueText: string | null;
  valuePercentPerYear: number | null;
  unit: string;
  compoundingConvention: string | null;
  dayCountConvention: string | null;
  officialSeriesKey: string | null;
  sourceRowChecksum: string;
  officialSourceLink: string;
};

export type LatestYieldRow = NormalizedObservation & {
  observationId: number | null;
  firstSeenAt: string | null;
  lastSeenAt: string | null;
  activeRevisionFlag: number | null;
  sourceRunId: number | null;
  rawSourceFileId: number | null;
  sourceHealthStatus: string;
  stalenessStatus: string;
  rawSourceChecksum: string | null;
  retrievedAtUtc: string | null;
  parserName: string | null;
  parserVersion: string | null;
};

export type HistoryPoint = {
  observationDate: string;
  publishedValueText: string | null;
  valuePercentPerYear: number | null;
  maturityLabel: string;
  measureLabel: string;
  sourceKey: string;
};
