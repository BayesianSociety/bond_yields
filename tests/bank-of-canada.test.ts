import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  buildBankOfCanadaUrl,
  normalizeBankOfCanadaRows,
  parseBankOfCanadaResponse
} from "@/source/official-sources/bank-of-canada";
import { getSourceRegistryEntry } from "@/source/ingestion/source-registry";

describe("Bank of Canada adapter", () => {
  const entry = getSourceRegistryEntry("bank-of-canada");

  it("builds official Valet latest and backfill URLs", () => {
    const latestUrl = buildBankOfCanadaUrl(entry, { mode: "latest" });
    expect(latestUrl).toContain("www.bankofcanada.ca/valet/observations/");
    expect(latestUrl).toContain("recent=60");
    expect(latestUrl).toContain("BD.CDN.2YR.DQ.YLD");
    expect(latestUrl).toContain("BD.CDN.RRB.DQ.YLD");

    const backfillUrl = buildBankOfCanadaUrl(entry, {
      mode: "backfill",
      startDate: "2026-01-01",
      endDate: "2026-05-06"
    });
    expect(backfillUrl).toContain("start_date=2026-01-01");
    expect(backfillUrl).toContain("end_date=2026-05-06");
  });

  it("parses and normalizes official-style Valet observations", () => {
    const fixture = readFileSync(
      path.join(process.cwd(), "tests", "parser-golden-files", "bank-of-canada-sample.json")
    );
    const parsed = parseBankOfCanadaResponse(fixture);
    expect(parsed).toHaveLength(8);

    const normalized = normalizeBankOfCanadaRows(entry, parsed);
    expect(normalized).toContainEqual(
      expect.objectContaining({
        sourceKey: "bank-of-canada",
        maturityLabel: "ten years",
        officialSeriesKey: "BD.CDN.10YR.DQ.YLD",
        observationDate: "2026-05-06",
        valuePercentPerYear: 3.15,
        unit: "percent per year"
      })
    );
  });
});
