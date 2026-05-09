"use client";

import { X } from "lucide-react";

import type { LatestYieldRow } from "@/source/types/observation";

export function SourceEvidenceDrawer({
  evidence,
  onClose
}: {
  evidence: LatestYieldRow | null;
  onClose: () => void;
}) {
  if (!evidence) {
    return null;
  }

  const items = [
    ["Official publisher", evidence.publisherLabel],
    ["Official source", evidence.officialSourceLink],
    ["Dataset", evidence.datasetLabel],
    ["Measure", evidence.measureLabel],
    ["Maturity", evidence.maturityLabel],
    ["Observation date", evidence.observationDate],
    ["Published value", evidence.publishedValueText ?? "missing"],
    ["Normalized value", formatValue(evidence.valuePercentPerYear)],
    ["Retrieval time", evidence.retrievedAtUtc ?? "not available"],
    ["Raw source checksum", evidence.rawSourceChecksum ?? "not available"],
    ["Parser", `${evidence.parserName ?? "unknown"} ${evidence.parserVersion ?? ""}`.trim()],
    ["Series key", evidence.officialSeriesKey ?? "not available"]
  ];

  return (
    <div className="drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Source evidence"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="panel-header" style={{ padding: 0, borderBottom: 0 }}>
          <div>
            <h2>Source evidence</h2>
            <p>{evidence.jurisdictionLabel} official observation provenance.</p>
          </div>
          <button className="button secondary" type="button" onClick={onClose} aria-label="Close">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="evidence-list">
          {items.map(([label, value]) => (
            <div className="evidence-item" key={label}>
              <div className="evidence-label">{label}</div>
              <div className="evidence-value">
                {label === "Official source" ? (
                  <a href={value} target="_blank" rel="noreferrer">
                    {value}
                  </a>
                ) : (
                  value
                )}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function formatValue(value: number | null) {
  return value === null ? "missing" : `${value.toFixed(6)} percent per year`;
}
