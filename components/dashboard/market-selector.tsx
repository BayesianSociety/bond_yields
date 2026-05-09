"use client";

import type { DashboardMarket } from "@/source/dashboard-data";

export function MarketSelector({
  markets,
  selectedSourceKey,
  onSelect
}: {
  markets: DashboardMarket[];
  selectedSourceKey: string;
  onSelect: (sourceKey: string) => void;
}) {
  return (
    <div className="segmented" role="tablist" aria-label="Market selection">
      {markets.map((market) => (
        <button
          className={`segment ${market.sourceKey === selectedSourceKey ? "active" : ""}`}
          key={market.sourceKey}
          type="button"
          role="tab"
          aria-selected={market.sourceKey === selectedSourceKey}
          onClick={() => onSelect(market.sourceKey)}
        >
          {market.jurisdictionLabel}
        </button>
      ))}
    </div>
  );
}
