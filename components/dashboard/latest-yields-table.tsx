"use client";

import type { DashboardMarket, DashboardValue } from "@/source/dashboard-data";
import type { LatestYieldRow } from "@/source/types/observation";
import { RevisionBadge } from "./revision-badge";
import { StaleDataBadge } from "./stale-data-badge";

const maturityColumns = ["two years", "five years", "ten years", "thirty years", "long term"];

export function LatestYieldsTable({
  markets,
  onSelectEvidence
}: {
  markets: DashboardMarket[];
  onSelectEvidence: (evidence: LatestYieldRow) => void;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Latest official yields</h2>
          <p>Values are shown only where an official source observation has been stored.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Market</th>
              <th>Measure</th>
              {maturityColumns.map((maturity) => (
                <th key={maturity}>{maturity}</th>
              ))}
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {markets.map((market) => (
              <tr key={market.sourceKey}>
                <td>
                  <strong>{market.jurisdictionLabel}</strong>
                  <div className="fine-print">{market.officialPublisherName}</div>
                </td>
                <td>{market.measureLabel}</td>
                {maturityColumns.map((maturity) => (
                  <td key={maturity}>{renderValue(findValue(market.values, maturity), onSelectEvidence)}</td>
                ))}
                <td>
                  <StaleDataBadge status={market.healthStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function findValue(values: DashboardValue[], maturityLabel: string) {
  return values.find((value) => value.maturityLabel === maturityLabel);
}

function renderValue(
  value: DashboardValue | undefined,
  onSelectEvidence: (evidence: LatestYieldRow) => void
) {
  if (!value) {
    return <span className="muted">not configured</span>;
  }

  if (value.valuePercentPerYear === null || !value.evidence) {
    return (
      <span>
        <span className="muted">{value.sourceHealthStatus}</span>
      </span>
    );
  }

  return (
    <span>
      <button className="value-button" type="button" onClick={() => onSelectEvidence(value.evidence!)}>
        {value.valuePercentPerYear.toFixed(2)}%
      </button>
      <div className="fine-print">{value.observationDate}</div>
      <RevisionBadge revised={Boolean(value.activeRevisionFlag)} />
    </span>
  );
}
