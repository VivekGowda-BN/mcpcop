"use client";

import { useState, type CSSProperties } from "react";
import rules from "../lib/risk-rules.json";
import { staticScore, severityPoints } from "../lib/score";
import { snapshots, type Snapshot } from "../lib/snapshots";

const levels = ["critical", "high", "medium", "low"] as const;

function levelEntries(sample: Snapshot) {
  return levels
    .map((level) => [level, sample.levels[level] ?? 0] as const)
    .filter(([, count]) => count > 0);
}

function SnapshotFace({ sample }: { sample: Snapshot }) {
  const reviewed = Math.round((sample.files / sample.candidates) * 100);
  const findings = levelEntries(sample);
  const reasons = rules.rules.filter(rule => sample.rules.includes(rule.id));
  reasons.sort((a, b) => severityPoints[b.severity] - severityPoints[a.severity]);

  return (
    <>
      <div className="report-head">
        <span>Pinned snapshot</span>
        <span>rev {sample.ref.slice(0, 8)}</span>
      </div>

      <div className="report-main">
        <p className="report-repo">{sample.repo}</p>
        <h2>{sample.name}</h2>
        <p className="report-context">
          Higher means fewer concerns in the files read.
        </p>

        <div className="report-metrics">
          <div className="report-count">
            <b>{staticScore(sample.levels, sample.files > 0) ?? "—"}</b>
            <span>/ 100 · Static review score</span>
          </div>
          <div className="report-levels">
            {findings.length ? (
              findings.map(([level, count]) => (
                <span className={`level level-${level}`} key={level}>
                  −{count * severityPoints[level]} · {level}
                </span>
              ))
            ) : (
              <span className="level level-none">No deductions</span>
            )}
          </div>
        </div>

        <p className="report-clean">
          {reasons.length ? <><strong>Review first:</strong> {reasons[0].title}.
            {reasons.length > 1 && ` Plus ${reasons.length - 1} other ${reasons.length === 2 ? "concern" : "concerns"}.`}</> :
            "No issues found by these checks."}
        </p>
        <div className="coverage">
          <div className="coverage-track" aria-hidden="true">
            <span style={{ width: `${reviewed}%` }} />
          </div>
          <p className="coverage-label">
            {sample.files} of {sample.candidates} candidate files read
            {sample.files >= sample.cap ? ` · ${sample.cap}-file cap` : ""}
          </p>
        </div>

        <p className="report-note">
          {sample.scanned} · Static checks only; runtime not tested.
        </p>
      </div>

    </>
  );
}

export default function CaseFile() {
  const [turn, setTurn] = useState(0);
  const index = turn % snapshots.length;
  const sample = snapshots[index];
  const cycle = () => setTurn((current) => current + 1);

  return (
    <aside className="snapshot-deck" aria-label="Repository scan snapshots">
      <div className="snapshot-pile">
        {snapshots.map((snapshot, position) => {
          const depth = (position - index + snapshots.length) % snapshots.length;
          return (
            <article
              key={snapshot.id}
              className="report"
              style={{ "--depth": depth } as CSSProperties}
              data-returning={turn > 0 && depth === snapshots.length - 1}
              inert={depth !== 0}
            >
              <SnapshotFace sample={snapshot} />
            </article>
          );
        })}
        <button
          className="snapshot-hit"
          type="button"
          aria-label="Show next snapshot"
          tabIndex={-1}
          onClick={cycle}
        />
      </div>
      <p className="sr-only" role="status">
        Snapshot {index + 1} of {snapshots.length}: {sample.name}
      </p>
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
            onClick={cycle}
          >
            Next snapshot
          </button>
        </div>
      </div>
    </aside>
  );
}
