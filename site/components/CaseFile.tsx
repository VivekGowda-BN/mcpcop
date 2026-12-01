"use client";

import { useState } from "react";
import expected from "../public/examples/expected.json";
import rules from "../lib/risk-rules.json";

const files = ["risky-mcp.json", "clean-tools.json", "poisoned-tools.json"] as const;

export default function CaseFile() {
  const [index, setIndex] = useState(0);
  const file = files[index];
  const report = expected[file];
  return (
    <aside className="casefile" aria-label="Sample audit report">
      <div className="file-tab">MCPcop / case files</div>
      <div className="sheet">
        <div className="file-meta"><span>Static analysis</span><span>File 0{index + 1} / 03</span></div>
        <div aria-live="polite">
          <h2>{file}</h2>
          <div className="verdict">
            <div><span className="score">{report.score}</span><span className="out-of"> / 100</span></div>
            <span className={`stamp ${report.score ? "flagged" : ""}`}>{report.level}</span>
          </div>
          <div className="rule-list">
            {report.rules.slice(0, 3).map(id => <div key={id}><code>{id}</code><span>{rules.rules.find(r => r.id === id)?.title}</span></div>)}
            {!report.rules.length && <p>None of the checked rules matched this sample.</p>}
            {report.rules.length > 3 && <small>{report.rules.length - 3} more matched rules in the full report</small>}
          </div>
        </div>
        <div className="case-tools">
          <a href={`/tester?example=${file.slice(0,-5)}`}>Open in tester ↗</a>
          <div><button aria-label="Previous sample" onClick={() => setIndex((index + files.length - 1) % files.length)}>←</button>
          <button aria-label="Next sample" onClick={() => setIndex((index + 1) % files.length)}>→</button></div>
        </div>
      </div>
    </aside>
  );
}
