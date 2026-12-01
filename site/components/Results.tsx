import type { scan } from "../lib/scan";
export default function Results({
  result,
}: {
  result: ReturnType<typeof scan>;
}) {
  return (
    <div className="results" aria-live="polite">
      <h3>{result.level}</h3>
      <p>Risk score: {result.score}/100</p>
      <meter min={0} max={100} value={result.score} aria-label="Risk score" />
      {result.findings.map((f, i) => (
        <article key={i}>
          <small
            style={{ color: f.severity === "critical" ? "#f87171" : "#fbbf24" }}
          >
            {f.severity} · {f.rule}
          </small>
          <h3>{f.title}</h3>
          <code>{f.where}</code>
          <pre>
            <code>{f.evidence}</code>
          </pre>
          <p>{f.why}</p>
          <p>Review this field before enabling the server.</p>
        </article>
      ))}
    </div>
  );
}
