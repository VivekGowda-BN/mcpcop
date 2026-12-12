"use client";

import { useState } from "react";
import rules from "../lib/risk-rules.json";
import { snapshots, type Snapshot } from "../lib/snapshots";

const levels = ["critical", "high", "medium", "low"] as const;

function levelEntries(sample: Snapshot) {
  return levels
    .map((level) => [level, sample.levels[level] ?? 0] as const)
    .filter(([, count]) => count > 0);
}

export default function CaseFile() {
  const [index, setIndex] = useState(0);
  const sample = snapshots[index];
  const reviewed = Math.round((sample.files / sample.candidates) * 100);
  const findings = levelEntries(sample);

  return (
    <aside className="report" aria-label="Repository scan snapshots">
      <div className="report-head">
        <span>Repository scan</span>
        <span>{sample.scanned}</span>
      </div>

      <div className="report-main" aria-live="polite">
        <p className="report-repo">{sample.repo}</p>
        <h2>{sample.name}</h2>

        <div className="report-metrics">
          <div className="report-count">
            <b>{sample.matches}</b>
            <span>{sample.matches === 1 ? "rule match" : "rule matches"}</span>
          </div>
          <div className="report-levels">
            {findings.length ? (
              findings.map(([level, count]) => (
                <span className={`level level-${level}`} key={level}>
                  {count} {level}
                </span>
              ))
            ) : (
              <span className="level level-none">No matches</span>
            )}
          </div>
        </div>

        <div className="coverage">
          <div className="coverage-track" aria-hidden="true">
            <span style={{ width: `${reviewed}%` }} />
          </div>
          <p className="coverage-label">
            {sample.files} of {sample.candidates} candidate files reviewed
          </p>
        </div>

        {sample.rules.length ? (
          <ul className="report-findings">
            {sample.rules.map((id) => {
              const rule = rules.rules.find((item) => item.id === id);
              return (
                <li key={id} data-severity={rule?.severity ?? "low"}>
                  <code>{id}</code>
                  <span>{rule?.title ?? "Matched rule"}</span>
                  <em>{rule?.severity ?? "low"}</em>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="report-clean">
            None of the checked rules matched. That is not a guarantee of
            safety.
          </p>
        )}

        <p className="report-note">
          Static matches, not confirmed exploits. Matches can include
          documentation examples. Revision {sample.ref.slice(0, 8)}.
        </p>
      </div>

      <div className="report-foot">
        <a href={`/tester?sample=${sample.id}#scan-input`}>
          Inspect this revision
        </a>
        <div className="report-controls">
          <span aria-hidden="true">
            {index + 1} / {snapshots.length}
          </span>
          <button
            type="button"
            onClick={() => setIndex((index + 1) % snapshots.length)}
          >
            Next sample
          </button>
        </div>
      </div>
    </aside>
  );
}
