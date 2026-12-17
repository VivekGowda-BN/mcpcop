"use client";

import { useState, type CSSProperties } from "react";
import rules from "../lib/risk-rules.json";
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
          Static check of one pinned revision. Matches are text patterns, not
          exploits.
        </p>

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
            {sample.files} of {sample.candidates} candidate files read
            {sample.files >= sample.cap ? ` · ${sample.cap}-file cap` : ""}
          </p>
        </div>

        {sample.rules.length ? (
          <>
            <p className="report-list-label">
              Matched rule types · {sample.rules.length}
            </p>
            <ul className="report-findings">
              {sample.rules.map((id) => {
                const rule = rules.rules.find((item) => item.id === id);
                return (
                  <li key={id} data-severity={rule?.severity ?? "low"}>
                    <span className="finding-name">
                      {rule?.title ?? "Matched rule"}
                    </span>
                    <span className="finding-meta">
                      <code>{id}</code>
                      <em>{rule?.severity ?? "low"}</em>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="report-clean">
            No checked rule matched. This is not a safety rating.
          </p>
        )}

        <p className="report-note">
          {sample.matches ? (
            <>
              <strong>A match is a line to review, not a verdict.</strong>{" "}
              Matches can include documentation examples. Scanned{" "}
              {sample.scanned}.
            </>
          ) : (
            <>
              Scanned {sample.scanned}. Static checks cannot see runtime
              behavior or later changes.
            </>
          )}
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
