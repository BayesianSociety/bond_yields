"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import type { DashboardMarket } from "@/source/dashboard-data";
import type { HistoryPoint } from "@/source/types/observation";
import { MarketSelector } from "./market-selector";

export function YieldCurveChart({
  markets,
  selectedSourceKey,
  onSelectMarket,
  history
}: {
  markets: DashboardMarket[];
  selectedSourceKey: string;
  onSelectMarket: (sourceKey: string) => void;
  history: HistoryPoint[];
}) {
  const selectedMarket = markets.find((market) => market.sourceKey === selectedSourceKey) ?? markets[0];
  const curveData =
    selectedMarket?.values
      .filter((value) => value.valuePercentPerYear !== null)
      .map((value) => ({
        maturity: value.maturityLabel,
        years: value.displayOrder,
        yield: value.valuePercentPerYear,
        observationDate: value.observationDate
      })) ?? [];

  return (
    <section className="panel chart-panel">
      <div className="panel-header">
        <div>
          <h2>Yield curve</h2>
          <p>Only stored official maturities are plotted. Missing values remain absent.</p>
        </div>
        <MarketSelector
          markets={markets}
          selectedSourceKey={selectedSourceKey}
          onSelect={onSelectMarket}
        />
      </div>
      {curveData.length === 0 ? (
        <div className="empty-state">No official curve observations stored for this market yet.</div>
      ) : (
        <div className="chart-body" aria-label={`${selectedMarket.jurisdictionLabel} yield curve`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={curveData} margin={{ top: 18, right: 22, left: 0, bottom: 10 }}>
              <CartesianGrid stroke="#d9e2ec" vertical={false} />
              <XAxis dataKey="maturity" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                width={44}
                tickFormatter={(value) => `${Number(value).toFixed(1)}%`}
              />
              <Tooltip
                formatter={(value) => [`${Number(value).toFixed(3)}%`, "yield"]}
                labelFormatter={(label) => `Maturity: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="yield"
                stroke="#174ea6"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <HistoricalChart history={history} />
    </section>
  );
}

function HistoricalChart({ history }: { history: HistoryPoint[] }) {
  if (history.length === 0) {
    return (
      <div className="empty-state">
        Historical Bank of Canada ten year observations will appear after ingestion or backfill.
      </div>
    );
  }

  return (
    <div>
      <div className="panel-header">
        <div>
          <h2>Historical ten year yield</h2>
          <p>Bank of Canada stored observations from the last year.</p>
        </div>
      </div>
      <div className="chart-body" aria-label="Historical ten year yield">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 18, right: 22, left: 0, bottom: 10 }}>
            <CartesianGrid stroke="#d9e2ec" vertical={false} />
            <XAxis dataKey="observationDate" tick={{ fontSize: 11 }} minTickGap={28} />
            <YAxis
              tick={{ fontSize: 12 }}
              width={44}
              tickFormatter={(value) => `${Number(value).toFixed(1)}%`}
            />
            <Tooltip formatter={(value) => [`${Number(value).toFixed(3)}%`, "yield"]} />
            <Line
              type="monotone"
              dataKey="valuePercentPerYear"
              stroke="#0f766e"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
