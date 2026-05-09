import type { SourceRegistryEntry } from "@/source/types/source";

export function maturityBySeriesKey(entry: SourceRegistryEntry, seriesKey: string) {
  return entry.supportedMaturities.find((maturity) => maturity.seriesKey === seriesKey);
}
