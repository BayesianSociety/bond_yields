import type { SourceHealthStatus, SourceKey } from "./source";

export type SourceHealth = {
  sourceKey: SourceKey;
  officialPublisherName: string;
  lastSuccessfulSourceRunId: number | null;
  lastAttemptedSourceRunId: number | null;
  lastSuccessfulRetrievalTime: string | null;
  lastAttemptedRetrievalTime: string | null;
  latestOfficialObservationDate: string | null;
  expectedLatestObservationDate: string | null;
  healthStatus: SourceHealthStatus;
  stalenessStatus: string;
  lastWarningMessage: string | null;
  lastFailureMessage: string | null;
};
