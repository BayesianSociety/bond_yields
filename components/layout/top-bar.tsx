import { RefreshCw } from "lucide-react";

import { refreshOfficialData } from "@/app/actions";

export function TopBar({
  lastSuccessfulIngestion,
  currentSourceCount,
  totalSourceCount
}: {
  lastSuccessfulIngestion: string | null;
  currentSourceCount: number;
  totalSourceCount: number;
}) {
  return (
    <header className="top-bar">
      <div>
        <h1>Official Government Bond Yields</h1>
        <p>
          Official, open source yield monitoring with stored source evidence, deterministic
          ingestion, and no inferred market values.
        </p>
      </div>
      <div className="top-actions">
        <div className="timestamp">
          Last successful ingestion:{" "}
          <strong>{lastSuccessfulIngestion ? formatDateTime(lastSuccessfulIngestion) : "not run"}</strong>
          <br />
          Sources current: {currentSourceCount} of {totalSourceCount}
        </div>
        <form action={refreshOfficialData}>
          <button className="button" type="submit">
            <RefreshCw size={16} aria-hidden="true" />
            Refresh official data
          </button>
        </form>
      </div>
    </header>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}
