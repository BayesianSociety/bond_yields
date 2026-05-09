import "./dashboard.css";

import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { ApplicationShell } from "@/components/layout/application-shell";
import { TopBar } from "@/components/layout/top-bar";
import { getDashboardData } from "@/source/dashboard-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function Home() {
  const data = getDashboardData();
  const currentSourceCount = data.markets.filter((market) => market.healthStatus === "current").length;

  return (
    <ApplicationShell>
      <TopBar
        lastSuccessfulIngestion={data.lastSuccessfulIngestion}
        currentSourceCount={currentSourceCount}
        totalSourceCount={data.markets.length}
      />
      <DashboardClient
        markets={data.markets}
        history={data.history}
        recentRevisions={data.recentRevisions as never}
      />
    </ApplicationShell>
  );
}
