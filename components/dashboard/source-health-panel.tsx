"use client";

import type { DashboardMarket } from "@/source/dashboard-data";
import { StaleDataBadge } from "./stale-data-badge";

export function SourceHealthPanel({ markets }: { markets: DashboardMarket[] }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Source health</h2>
          <p>Each status reflects the configured official source adapter.</p>
        </div>
      </div>
      <div className="health-list">
        {markets.map((market) => (
          <div className="health-row" key={market.sourceKey}>
            <div>
              <strong>{market.jurisdictionLabel}</strong>
              <div className="fine-print">
                {market.latestOfficialObservationDate ?? "no official observation stored"}
              </div>
              <div className="fine-print">{market.stalenessStatus}</div>
            </div>
            <StaleDataBadge status={market.healthStatus} />
          </div>
        ))}
      </div>
    </section>
  );
}
