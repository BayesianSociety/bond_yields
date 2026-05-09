import "server-only";

import { z } from "zod";

import { checksumSha256 } from "@/source/ingestion/store-raw-source";
import type { NormalizedObservation } from "@/source/types/observation";
import type { IngestionMode, SourceRegistryEntry } from "@/source/types/source";
import { maturityBySeriesKey } from "@/source/normalization/maturity";

const valetValueSchema = z
  .object({
    v: z.union([z.string(), z.number(), z.null()]).optional()
  })
  .passthrough();

const valetObservationSchema = z
  .object({
    d: z.string()
  })
  .catchall(valetValueSchema.optional());

const valetResponseSchema = z.object({
  observations: z.array(valetObservationSchema)
});

export type BankOfCanadaParsedRow = {
  observationDate: string;
  officialSeriesKey: string;
  publishedValueText: string | null;
  valuePercentPerYear: number | null;
};

export function buildBankOfCanadaUrl(
  entry: SourceRegistryEntry,
  values: { mode: IngestionMode; startDate?: string; endDate?: string; recentDays?: number }
) {
  const series = entry.supportedMaturities
    .map((maturity) => maturity.seriesKey)
    .filter(Boolean)
    .join(",");
  const url = new URL(`https://www.bankofcanada.ca/valet/observations/${series}/json`);

  if (values.mode === "backfill") {
    if (!values.startDate || !values.endDate) {
      throw new Error("Backfill mode requires startDate and endDate.");
    }
    url.searchParams.set("start_date", values.startDate);
    url.searchParams.set("end_date", values.endDate);
  } else {
    url.searchParams.set("recent", String(values.recentDays ?? 60));
  }

  return url.toString();
}

export function parseBankOfCanadaResponse(body: Buffer | string) {
  const text = Buffer.isBuffer(body) ? body.toString("utf8") : body;
  const parsed = valetResponseSchema.parse(JSON.parse(text));
  const rows: BankOfCanadaParsedRow[] = [];

  for (const observation of parsed.observations) {
    for (const [key, rawValue] of Object.entries(observation)) {
      if (key === "d") {
        continue;
      }
      const value = valetValueSchema.optional().parse(rawValue);
      const publishedValueText =
        value?.v === undefined || value.v === null ? null : String(value.v).trim();
      const valuePercentPerYear =
        publishedValueText === null || publishedValueText === ""
          ? null
          : Number.parseFloat(publishedValueText);

      if (publishedValueText !== null && !Number.isFinite(valuePercentPerYear)) {
        throw new Error(`Could not parse Bank of Canada value for ${key} on ${observation.d}.`);
      }

      rows.push({
        observationDate: observation.d,
        officialSeriesKey: key,
        publishedValueText,
        valuePercentPerYear
      });
    }
  }

  return rows;
}

export function normalizeBankOfCanadaRows(
  entry: SourceRegistryEntry,
  rows: BankOfCanadaParsedRow[]
): NormalizedObservation[] {
  return rows.map((row) => {
    const maturity = maturityBySeriesKey(entry, row.officialSeriesKey);
    if (!maturity) {
      throw new Error(`Unexpected Bank of Canada series key: ${row.officialSeriesKey}`);
    }

    const sourceRowChecksum = checksumSha256(
      JSON.stringify({
        sourceKey: entry.sourceKey,
        seriesKey: row.officialSeriesKey,
        observationDate: row.observationDate,
        publishedValueText: row.publishedValueText
      })
    );

    return {
      sourceKey: entry.sourceKey,
      jurisdictionLabel: entry.jurisdictionLabel,
      publisherLabel: entry.officialPublisherName,
      datasetLabel: entry.datasetLabel,
      curveLabel: entry.curveLabel,
      instrumentScope: entry.instrumentScope,
      measureLabel: entry.measureLabel,
      maturityLabel: maturity.label,
      maturityYears: maturity.years,
      displayOrder: maturity.displayOrder,
      observationDate: row.observationDate,
      publicationDate: null,
      publishedValueText: row.publishedValueText,
      valuePercentPerYear: row.valuePercentPerYear,
      unit: entry.unit,
      compoundingConvention: entry.compoundingConvention,
      dayCountConvention: entry.dayCountConvention,
      officialSeriesKey: row.officialSeriesKey,
      sourceRowChecksum,
      officialSourceLink: entry.officialSourcePage
    };
  });
}

export function getLatestObservationDate(rows: NormalizedObservation[]) {
  return rows.reduce<string | null>((latest, row) => {
    if (!latest || row.observationDate > latest) {
      return row.observationDate;
    }
    return latest;
  }, null);
}

export function getBankOfCanadaStaleness(latestObservationDate: string | null, now = new Date()) {
  if (!latestObservationDate) {
    return { healthStatus: "missing", stalenessStatus: "missing" };
  }

  const latest = new Date(`${latestObservationDate}T00:00:00.000Z`);
  const ageInDays = Math.floor((now.getTime() - latest.getTime()) / (24 * 60 * 60 * 1000));
  if (ageInDays > 5) {
    return { healthStatus: "stale", stalenessStatus: `stale by ${ageInDays} calendar days` };
  }
  return { healthStatus: "current", stalenessStatus: "current" };
}
