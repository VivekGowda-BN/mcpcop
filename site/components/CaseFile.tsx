"use client";
import { useState } from "react";
import { snapshots } from "../lib/snapshots";
import rules from "../lib/risk-rules.json";
import Spotlight from "./Spotlight";

export default function CaseFile() {
  const [index, setIndex] = useState(0);
  const sample = snapshots[index];
  return <aside className="casefile" aria-label="Repository scan snapshots">
    <Spotlight className="sheet">
      <div className="file-meta"><span>REPOSITORY SCAN</span><span>12 DEC 2026</span></div>
      <div className="scan-art" aria-hidden="true">
        <svg viewBox="0 0 250 116" fill="none">
          {[44, 30, 16, 2].map((y, i) => <g key={y} transform={`translate(0 ${y})`}>
            <path d="M38 36 125 4l87 32-87 33Z" fill={i === 3 ? "#156f58" : "#122f29"} stroke="#50d5a7"/>
            <path d="m67 36 58-21 58 21-58 22Z" stroke="#72e4ba" strokeDasharray="2 4"/>
          </g>)}
          <path d="m106 38 12 5 24-12" stroke="#cbffe5" strokeWidth="3"/>
        </svg>
        <small>STATIC<br/>ANALYSIS</small>
      </div>
      <div aria-live="polite">
        <small>{sample.repo}</small><h2>{sample.name}</h2>
        <p className="scan-metric"><b>{sample.matches}</b> rule matches <span>{sample.files}/{sample.candidates} files reviewed</span></p>
        <div className="rule-list">{sample.rules.map(id => <div key={id}><code>{id}</code>{rules.rules.find(r => r.id === id)?.title}</div>)}</div>
        <small>Revision {sample.ref.slice(0, 8)} · Matches can include examples.</small>
      </div>
      <div className="case-tools"><a href={`/tester?sample=${sample.id}#scan-input`}>Inspect this revision ↗</a>
        <div><span>{index + 1}/{snapshots.length}</span> <button aria-label="Next sample" onClick={() => setIndex((index + 1) % snapshots.length)}>→</button></div>
      </div>
    </Spotlight>
  </aside>;
}
