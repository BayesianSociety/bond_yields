import "server-only";

import { getDatabase } from "@/source/database/connection";
import {
  getAllSourceHealth,
  getHistory,
  getLastSuccessfulIngestion,
  getLatestObservations,
  getRecentRevisions
} from "@/source/database/queries";
import { daysAgo, todayIso } from "@/source/normalization/date";
import { sourceRegistry } from "@/source/ingestion/source-registry";
import type { HistoryPoint, LatestYieldRow } from "@/source/types/observation";

export type DashboardValue = {
  maturityLabel: string;
  displayOrder: number;
  valuePercentPerYear: number | null;
  publishedValueText: string | null;
  observationDate: string | null;
  sourceHealthStatus: string;
  stalenessStatus: string;
  activeRevisionFlag: number | null;
  officialSourceLink: string | null;
  evidence: LatestYieldRow | null;
};

export type DashboardMarket = {
  sourceKey: string;
  jurisdictionLabel: string;
  officialPublisherName: string;
  measureLabel: string;
  liveEnabled: boolean;
  healthStatus: string;
  stalenessStatus: string;
  latestOfficialObservationDate: string | null;
  summaryValue: DashboardValue | null;
  values: DashboardValue[];
};

function rowKey(sourceKey: string, maturityLabel: string) {
  return `${sourceKey}|${maturityLabel}`;
}

function asLatestRows(rows: unknown[]) {
  return rows.map((row) => ({ ...(row as LatestYieldRow) })) as LatestYieldRow[];
}

export function getDashboardData() {
  const db = getDatabase();
  const latestRows = asLatestRows(getLatestObservations(db));
  const latestByKey = new Map(
    latestRows.map((row) => [rowKey(row.sourceKey, row.maturityLabel), row])
  );
  const healthRows = getAllSourceHealth(db).map((row) => ({ ...row }));
  const healthBySource = new Map(healthRows.map((row) => [String(row.sourceKey), row]));

  const markets: DashboardMarket[] = sourceRegistry.map((entry) => {
    const health = healthBySource.get(entry.sourceKey);
    const values = entry.supportedMaturities
      .filter((maturity) => maturity.isDefault)
      .map<DashboardValue>((maturity) => {
        const row = latestByKey.get(rowKey(entry.sourceKey, maturity.label));
        return {
          maturityLabel: maturity.label,
          displayOrder: maturity.displayOrder,
          valuePercentPerYear: row?.valuePercentPerYear ?? null,
          publishedValueText: row?.publishedValueText ?? null,
          observationDate: row?.observationDate ?? null,
          sourceHealthStatus:
            row?.sourceHealthStatus ?? (entry.liveEnabled ? "missing" : "pending"),
          stalenessStatus: row?.stalenessStatus ?? (entry.liveEnabled ? "missing" : "pending"),
          activeRevisionFlag: row?.activeRevisionFlag ?? null,
          officialSourceLink: row?.officialSourceLink ?? entry.officialSourcePage,
          evidence: row ?? null
        };
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);

    const summaryValue =
      values.find((value) => value.maturityLabel === "ten years") ??
      values.find((value) => value.maturityLabel === "long term") ??
      values[0] ??
      null;

    return {
      sourceKey: entry.sourceKey,
      jurisdictionLabel: entry.jurisdictionLabel,
      officialPublisherName: entry.officialPublisherName,
      measureLabel: entry.measureLabel,
      liveEnabled: entry.liveEnabled,
      healthStatus: String(health?.healthStatus ?? (entry.liveEnabled ? "missing" : "pending")),
      stalenessStatus: String(
        health?.stalenessStatus ?? (entry.liveEnabled ? "missing" : "pending")
      ),
      latestOfficialObservationDate:
        typeof health?.latestOfficialObservationDate === "string"
          ? health.latestOfficialObservationDate
          : null,
      summaryValue,
      values
    };
  });

  const history = getHistory(db, {
    sourceKey: "bank-of-canada",
    maturityLabel: "ten years",
    startDate: daysAgo(365),
    endDate: todayIso()
  }).map((row) => ({ ...(row as HistoryPoint) })) as HistoryPoint[];

  return {
    markets,
    latestRows,
    healthRows,
    recentRevisions: getRecentRevisions(db).map((row) => ({ ...row })),
    lastSuccessfulIngestion: getLastSuccessfulIngestion(db).lastSuccessfulRetrievalTime,
    history
  };
}
