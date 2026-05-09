export type SourceKey =
  | "bank-of-canada"
  | "united-states-treasury"
  | "european-central-bank"
  | "bank-of-england"
  | "ministry-of-finance-japan"
  | "reserve-bank-of-australia";

export type SourceStatus = "running" | "succeeded" | "failed";

export type SourceHealthStatus = "current" | "stale" | "missing" | "failed" | "pending";

export type IngestionMode = "latest" | "backfill";

export type SourceMaturity = {
  label: string;
  years: number | null;
  seriesKey?: string;
  displayOrder: number;
  isDefault: boolean;
};

export type SourceRegistryEntry = {
  sourceKey: SourceKey;
  jurisdictionLabel: string;
  officialPublisherName: string;
  officialSourcePage: string;
  officialDownloadSourcePattern: string;
  allowedHostNames: string[];
  datasetLabel: string;
  curveLabel: string;
  measureLabel: string;
  instrumentScope: string;
  supportedMaturities: SourceMaturity[];
  unit: string;
  compoundingConvention: string | null;
  dayCountConvention: string | null;
  publisherTimeZone: string;
  expectedPublicationCadence: string;
  parserName: string;
  parserVersion: string;
  stalenessRule: string;
  historicalBackfillStrategy: string;
  futureUpdateStrategy: string;
  liveEnabled: boolean;
};
