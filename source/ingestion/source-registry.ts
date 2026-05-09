import "server-only";

import type { SourceKey, SourceRegistryEntry } from "@/source/types/source";

const bankOfCanadaMaturities = [
  {
    label: "two years",
    years: 2,
    seriesKey: "BD.CDN.2YR.DQ.YLD",
    displayOrder: 20,
    isDefault: true
  },
  {
    label: "three years",
    years: 3,
    seriesKey: "BD.CDN.3YR.DQ.YLD",
    displayOrder: 30,
    isDefault: false
  },
  {
    label: "five years",
    years: 5,
    seriesKey: "BD.CDN.5YR.DQ.YLD",
    displayOrder: 50,
    isDefault: true
  },
  {
    label: "seven years",
    years: 7,
    seriesKey: "BD.CDN.7YR.DQ.YLD",
    displayOrder: 70,
    isDefault: false
  },
  {
    label: "ten years",
    years: 10,
    seriesKey: "BD.CDN.10YR.DQ.YLD",
    displayOrder: 100,
    isDefault: true
  },
  {
    label: "long term",
    years: 30,
    seriesKey: "BD.CDN.LONG.DQ.YLD",
    displayOrder: 300,
    isDefault: true
  },
  {
    label: "long term real return bond",
    years: 30,
    seriesKey: "BD.CDN.RRB.DQ.YLD",
    displayOrder: 310,
    isDefault: false
  }
] satisfies SourceRegistryEntry["supportedMaturities"];

export const sourceRegistry: SourceRegistryEntry[] = [
  {
    sourceKey: "bank-of-canada",
    jurisdictionLabel: "Canada",
    officialPublisherName: "Bank of Canada",
    officialSourcePage: "https://www.bankofcanada.ca/rates/interest-rates/canadian-bonds/",
    officialDownloadSourcePattern:
      "https://www.bankofcanada.ca/valet/observations/{series}/json",
    allowedHostNames: ["www.bankofcanada.ca", "bankofcanada.ca"],
    datasetLabel: "Selected benchmark Government of Canada bond yields",
    curveLabel: "Selected benchmark Government of Canada bond yields",
    measureLabel: "Government of Canada benchmark yield",
    instrumentScope: "Selected benchmark Government of Canada bonds",
    supportedMaturities: bankOfCanadaMaturities,
    unit: "percent per year",
    compoundingConvention: null,
    dayCountConvention: null,
    publisherTimeZone: "America/Toronto",
    expectedPublicationCadence: "Canadian business days",
    parserName: "bank-of-canada-valet",
    parserVersion: "1.0.0",
    stalenessRule: "Stale after five calendar days without a newer official observation.",
    historicalBackfillStrategy:
      "Use the official Bank of Canada Valet observations endpoint with start_date and end_date.",
    futureUpdateStrategy:
      "Use the official Bank of Canada Valet observations endpoint with a recent window.",
    liveEnabled: true
  },
  {
    sourceKey: "united-states-treasury",
    jurisdictionLabel: "United States",
    officialPublisherName: "United States Department of the Treasury",
    officialSourcePage:
      "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?field_tdr_date_value=2026&type=daily_treasury_yield_curve",
    officialDownloadSourcePattern:
      "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?field_tdr_date_value={year}&type=daily_treasury_yield_curve",
    allowedHostNames: ["home.treasury.gov"],
    datasetLabel: "Daily Treasury Par Yield Curve Rates",
    curveLabel: "Daily Treasury par yield curve",
    measureLabel: "Treasury par yield",
    instrumentScope: "United States Treasury securities",
    supportedMaturities: [
      { label: "two years", years: 2, displayOrder: 20, isDefault: true },
      { label: "five years", years: 5, displayOrder: 50, isDefault: true },
      { label: "ten years", years: 10, displayOrder: 100, isDefault: true },
      { label: "thirty years", years: 30, displayOrder: 300, isDefault: true }
    ],
    unit: "percent per year",
    compoundingConvention: null,
    dayCountConvention: null,
    publisherTimeZone: "America/New_York",
    expectedPublicationCadence: "United States business days",
    parserName: "pending-united-states-treasury",
    parserVersion: "0.0.0",
    stalenessRule: "Pending adapter implementation.",
    historicalBackfillStrategy: "Pending adapter implementation.",
    futureUpdateStrategy: "Pending adapter implementation.",
    liveEnabled: false
  },
  {
    sourceKey: "european-central-bank",
    jurisdictionLabel: "Euro area",
    officialPublisherName: "European Central Bank",
    officialSourcePage: "https://data.ecb.europa.eu/methodology/yield-curves",
    officialDownloadSourcePattern:
      "https://data-api.ecb.europa.eu/service/data/YC/{seriesKey}",
    allowedHostNames: ["data.ecb.europa.eu", "data-api.ecb.europa.eu"],
    datasetLabel: "Yield curve dataset for euro area central government bonds",
    curveLabel: "Euro area all ratings government par yield curve",
    measureLabel: "Euro area all ratings government par yield",
    instrumentScope: "Euro area central government bonds",
    supportedMaturities: [
      { label: "two years", years: 2, displayOrder: 20, isDefault: true },
      { label: "five years", years: 5, displayOrder: 50, isDefault: true },
      { label: "ten years", years: 10, displayOrder: 100, isDefault: true },
      { label: "thirty years", years: 30, displayOrder: 300, isDefault: true }
    ],
    unit: "percent per year",
    compoundingConvention: null,
    dayCountConvention: null,
    publisherTimeZone: "Europe/Frankfurt",
    expectedPublicationCadence: "European Central Bank business days",
    parserName: "pending-european-central-bank",
    parserVersion: "0.0.0",
    stalenessRule: "Pending adapter implementation.",
    historicalBackfillStrategy: "Pending adapter implementation.",
    futureUpdateStrategy: "Pending adapter implementation.",
    liveEnabled: false
  },
  {
    sourceKey: "bank-of-england",
    jurisdictionLabel: "United Kingdom",
    officialPublisherName: "Bank of England",
    officialSourcePage: "https://www.bankofengland.co.uk/statistics/yield-curves",
    officialDownloadSourcePattern:
      "https://www.bankofengland.co.uk/statistics/yield-curves",
    allowedHostNames: ["www.bankofengland.co.uk", "bankofengland.co.uk"],
    datasetLabel: "Yield curves, daily nominal government liability curve",
    curveLabel: "Nominal government liability spot curve",
    measureLabel: "Nominal government liability spot curve",
    instrumentScope: "United Kingdom government liabilities",
    supportedMaturities: [
      { label: "two years", years: 2, displayOrder: 20, isDefault: true },
      { label: "five years", years: 5, displayOrder: 50, isDefault: true },
      { label: "ten years", years: 10, displayOrder: 100, isDefault: true },
      { label: "thirty years", years: 30, displayOrder: 300, isDefault: true }
    ],
    unit: "percent per year",
    compoundingConvention: "continuously compounded",
    dayCountConvention: null,
    publisherTimeZone: "Europe/London",
    expectedPublicationCadence: "United Kingdom business days with one business day lag",
    parserName: "pending-bank-of-england",
    parserVersion: "0.0.0",
    stalenessRule: "Pending adapter implementation.",
    historicalBackfillStrategy: "Pending adapter implementation.",
    futureUpdateStrategy: "Pending adapter implementation.",
    liveEnabled: false
  },
  {
    sourceKey: "ministry-of-finance-japan",
    jurisdictionLabel: "Japan",
    officialPublisherName: "Ministry of Finance Japan",
    officialSourcePage: "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/index.htm",
    officialDownloadSourcePattern:
      "https://www.mof.go.jp/english/policy/jgbs/reference/interest_rate/{file}",
    allowedHostNames: ["www.mof.go.jp"],
    datasetLabel: "Interest Rate data for Japanese government bonds",
    curveLabel: "Japanese government bond constant maturity rates",
    measureLabel: "Government bond constant maturity rate",
    instrumentScope: "Japanese government bonds",
    supportedMaturities: [
      { label: "two years", years: 2, displayOrder: 20, isDefault: true },
      { label: "five years", years: 5, displayOrder: 50, isDefault: true },
      { label: "ten years", years: 10, displayOrder: 100, isDefault: true },
      { label: "twenty years", years: 20, displayOrder: 200, isDefault: true },
      { label: "thirty years", years: 30, displayOrder: 300, isDefault: true },
      { label: "forty years", years: 40, displayOrder: 400, isDefault: true }
    ],
    unit: "percent per year",
    compoundingConvention: "semiannual compound",
    dayCountConvention: null,
    publisherTimeZone: "Asia/Tokyo",
    expectedPublicationCadence: "Japan business days with one business day lag",
    parserName: "pending-ministry-of-finance-japan",
    parserVersion: "0.0.0",
    stalenessRule: "Pending adapter implementation.",
    historicalBackfillStrategy: "Pending adapter implementation.",
    futureUpdateStrategy: "Pending adapter implementation.",
    liveEnabled: false
  },
  {
    sourceKey: "reserve-bank-of-australia",
    jurisdictionLabel: "Australia",
    officialPublisherName: "Reserve Bank of Australia",
    officialSourcePage: "https://www.rba.gov.au/statistics/tables/",
    officialDownloadSourcePattern: "https://www.rba.gov.au/statistics/tables/xls/f02d.xls",
    allowedHostNames: ["www.rba.gov.au", "rba.gov.au"],
    datasetLabel: "Capital Market Yields, Government Bonds, Daily, table F2",
    curveLabel: "Australian Government bond yields",
    measureLabel: "Australian Government bond yield",
    instrumentScope: "Australian Government bonds",
    supportedMaturities: [
      { label: "two years", years: 2, displayOrder: 20, isDefault: true },
      { label: "three years", years: 3, displayOrder: 30, isDefault: true },
      { label: "five years", years: 5, displayOrder: 50, isDefault: true },
      { label: "ten years", years: 10, displayOrder: 100, isDefault: true }
    ],
    unit: "percent per year",
    compoundingConvention: null,
    dayCountConvention: null,
    publisherTimeZone: "Australia/Sydney",
    expectedPublicationCadence: "Weekly publication with daily values through two business days earlier",
    parserName: "pending-reserve-bank-of-australia",
    parserVersion: "0.0.0",
    stalenessRule: "Pending adapter implementation.",
    historicalBackfillStrategy: "Pending adapter implementation.",
    futureUpdateStrategy: "Pending adapter implementation.",
    liveEnabled: false
  }
];

export function getSourceRegistryEntry(sourceKey: SourceKey) {
  const entry = sourceRegistry.find((source) => source.sourceKey === sourceKey);
  if (!entry) {
    throw new Error(`Unknown source key: ${sourceKey}`);
  }
  return entry;
}

export function getLiveSourceRegistryEntries() {
  return sourceRegistry.filter((source) => source.liveEnabled);
}
