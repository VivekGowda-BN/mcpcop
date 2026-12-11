import type { scan } from "../lib/scan";
import type { RepoReport, SkillReport } from "../lib/repo";

function action(severity: string) {
  if (severity === "critical")
    return "Do not enable this server until this text is removed or explained.";
  if (severity === "high")
    return "Remove or rewrite this field, or allow the server only with approval on every call.";
  return "Review this field before enabling the server.";
}

function title(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Skill({ skill }: { skill: SkillReport }) {
  return (
    <article className="skill">
      <small>{skill.kind} · {skill.path}</small>
      <h4>{skill.name}</h4>
      <p>{skill.what}</p>
      {!!skill.how.length && (
        <>
          <h5>How it works</h5>
          <ol>
            {skill.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      )}
      {!!skill.commands.length && (
        <>
          <h5>Commands it documents</h5>
          <pre>
            <code>{skill.commands.join("\n")}</code>
          </pre>
        </>
      )}
      {!!skill.files.length && (
        <p className="skill-files">
          Referenced files: <code>{skill.files.join(", ")}</code>
        </p>
      )}
      {!!skill.notes.length && (
        <>
          <h5>Security &amp; suggested use</h5>
          {skill.findings.map(f => <div key={f.rule} className="artifact-finding">
            <strong>{f.severity.toUpperCase()} · {f.title}</strong>
            <p><code>{f.rule} · {f.where}</code></p><pre>{f.evidence}</pre><p>{f.why}</p>
          </div>)}
          <ul>
            {skill.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

function RepoResult({ report }: { report: RepoReport }) {
  return (
    <div className="results repo-results" aria-live="polite">
      <small>Repository review</small>
      <h3>{report.repo.label}</h3>
      <p>{report.summary}</p>
      <p className="repo-meta">
        {!!report.repo.language && <span>{report.repo.language}</span>}
        {report.repo.stars > 0 && <span>{report.repo.stars} stars</span>}
        <span>
          {report.counts.skills} of {report.counts.total} candidate files
        </span>
      </p>
      <h4>How this was read</h4>
      <ul>
        {report.how.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      {report.counts.skipped > 0 && (
        <p>
          {report.counts.skipped} more file
          {report.counts.skipped === 1 ? " was" : "s were"} not read: the list is
          capped at 8 and individual files over 64 KB are skipped.
        </p>
      )}
      {report.skills.map((skill) => (
        <Skill key={skill.path} skill={skill} />
      ))}
    </div>
  );
}

export default function Results({
  result,
}: {
  result: ReturnType<typeof scan> | RepoReport | {kind:"document"; document:SkillReport};
}) {
  if (result.kind === "document") return <div className="results repo-results" aria-live="polite"><Skill skill={result.document}/></div>;
  if (result.kind === "repo") return <RepoResult report={result} />;
  return (
    <div className="results" aria-live="polite">
      <small>Detailed scan report</small>
      <h3>What it does</h3>
      <p>{result.analysis.what}</p>
      {!!result.analysis.declarations?.length && <details><summary>Declared tools and inputs</summary>
        <ul>{result.analysis.declarations.map((text,i) => <li key={i}>{text}</li>)}</ul>
      </details>}
      <h4>How it was checked</h4>
      <ul>
        {result.analysis.how.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      {!!result.analysis.capabilities.length && (
        <>
          <h4>What it can touch</h4>
          <div className="capabilities">
            {result.analysis.capabilities.map((capability) => (
              <article className="cap" key={capability.label}>
                <h5>{title(capability.label)}</h5>
                <p>{capability.detail}</p>
                <small>{capability.tools.join(" · ")}</small>
              </article>
            ))}
          </div>
        </>
      )}
      <div className="verdict-line">
        <h3>{result.level}</h3>
        <p>Risk score: {result.score}/100</p>
        <meter min={0} max={100} value={result.score} aria-label="Risk score" />
        {!result.findings.length && (
          <p>
            None of the checked rules matched. That is not a security guarantee:
            runtime output and later changes are outside this check.
          </p>
        )}
      </div>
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
          <p>{action(f.severity)}</p>
        </article>
      ))}
    </div>
  );
}
