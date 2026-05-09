"use client";

import { useMemo, useState } from "react";

import type { DashboardMarket } from "@/source/dashboard-data";
import type { HistoryPoint, LatestYieldRow } from "@/source/types/observation";
import { LatestYieldsTable } from "./latest-yields-table";
import { MarketSummaryGrid } from "./market-summary-grid";
import { SourceEvidenceDrawer } from "./source-evidence-drawer";
import { SourceHealthPanel } from "./source-health-panel";
import { YieldCurveChart } from "./yield-curve-chart";

type RevisionRow = {
  id: number;
  sourceKey: string;
  jurisdictionLabel: string;
  maturityLabel: string;
  observationDate: string;
  previousPublishedValueText: string | null;
  newPublishedValueText: string | null;
  revisionDetectedAtUtc: string;
};

export function DashboardClient({
  markets,
  history,
  recentRevisions
}: {
  markets: DashboardMarket[];
  history: HistoryPoint[];
  recentRevisions: RevisionRow[];
}) {
  const defaultSourceKey = useMemo(
    () => markets.find((market) => market.liveEnabled)?.sourceKey ?? markets[0]?.sourceKey ?? "",
    [markets]
  );
  const [selectedSourceKey, setSelectedSourceKey] = useState(defaultSourceKey);
  const [selectedEvidence, setSelectedEvidence] = useState<LatestYieldRow | null>(null);

  return (
    <>
      <MarketSummaryGrid markets={markets} />
      <div className="dashboard-grid">
        <div style={{ display: "grid", gap: 18 }}>
          <LatestYieldsTable markets={markets} onSelectEvidence={setSelectedEvidence} />
          <YieldCurveChart
            markets={markets}
            selectedSourceKey={selectedSourceKey}
            onSelectMarket={setSelectedSourceKey}
            history={history}
          />
        </div>
        <aside className="side-stack">
          <SourceHealthPanel markets={markets} />
          <RecentRevisionsPanel revisions={recentRevisions} />
        </aside>
      </div>
      <SourceEvidenceDrawer evidence={selectedEvidence} onClose={() => setSelectedEvidence(null)} />
    </>
  );
}

function RecentRevisionsPanel({ revisions }: { revisions: RevisionRow[] }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Recent revisions</h2>
          <p>Official changes to previously stored observations.</p>
        </div>
      </div>
      {revisions.length === 0 ? (
        <div className="empty-state">No official revisions recorded.</div>
      ) : (
        <div className="health-list">
          {revisions.map((revision) => (
            <div className="health-row" key={revision.id}>
              <div>
                <strong>{revision.jurisdictionLabel}</strong>
                <div className="fine-print">
                  {revision.maturityLabel} · {revision.observationDate}
                </div>
                <div className="fine-print">
                  {revision.previousPublishedValueText ?? "missing"} to{" "}
                  {revision.newPublishedValueText ?? "missing"}
                </div>
              </div>
              <span className="badge revised">revised</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
