import type { DashboardMarket } from "@/source/dashboard-data";
import { RevisionBadge } from "./revision-badge";
import { StaleDataBadge } from "./stale-data-badge";

export function MarketSummaryGrid({ markets }: { markets: DashboardMarket[] }) {
  return (
    <section className="summary-grid" aria-label="Market summary">
      {markets.map((market) => (
        <article className="summary-card" key={market.sourceKey}>
          <div className="card-top">
            <div>
              <h2 className="market-name">{market.jurisdictionLabel}</h2>
              <div className="publisher">{market.officialPublisherName}</div>
            </div>
            <StaleDataBadge status={market.healthStatus} />
          </div>
          {market.summaryValue?.valuePercentPerYear === null || !market.summaryValue ? (
            <div className="yield-value missing">{market.liveEnabled ? "missing" : "pending"}</div>
          ) : (
            <div className="yield-value">{market.summaryValue.valuePercentPerYear.toFixed(2)}%</div>
          )}
          <div className="fine-print">
            {market.summaryValue?.maturityLabel ?? "default maturity"} ·{" "}
            {market.summaryValue?.observationDate ?? "no official observation stored"}
          </div>
          <div style={{ marginTop: 10 }}>
            <RevisionBadge revised={Boolean(market.summaryValue?.activeRevisionFlag)} />
          </div>
        </article>
      ))}
    </section>
  );
}
