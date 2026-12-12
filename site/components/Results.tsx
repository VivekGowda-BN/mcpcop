import type { scan } from "../lib/scan";
import type { RepoReport, SkillReport } from "../lib/repo";

type Severity = "critical" | "high" | "medium" | "low";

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

function state(findings: SkillReport["findings"]) {
  if (!findings.length) return { label: "No matches", tone: "none" };
  const severe = findings.some(
    (finding) =>
      finding.severity === "critical" || finding.severity === "high",
  );
  return {
    label: `${findings.length} ${findings.length === 1 ? "match" : "matches"}`,
    tone: severe ? "high" : "medium",
  };
}

function Skill({
  skill,
  open = false,
}: {
  skill: SkillReport;
  open?: boolean;
}) {
  const result = state(skill.findings);
  return (
    <details className="skill" open={open}>
      <summary>
        <span className="skill-title">
          <span className="skill-name">{skill.name}</span>
          <small>
            {skill.kind} · {skill.path}
          </small>
        </span>
        <span className={`skill-state skill-state-${result.tone}`}>
          {result.label}
        </span>
      </summary>
      <div className="skill-body">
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
        {!!skill.findings.length && (
          <>
            <h5>Security and suggested use</h5>
            {skill.findings.map((finding) => (
              <div
                key={finding.rule}
                className="artifact-finding"
                data-severity={finding.severity}
              >
                <strong>
                  {finding.severity} · {finding.title}
                </strong>
                <p>
                  <code>
                    {finding.rule} · {finding.where}
                  </code>
                </p>
                <pre>{finding.evidence}</pre>
                <p>{finding.why}</p>
              </div>
            ))}
          </>
        )}
        {!!skill.notes.length && (
          <ul>
            {skill.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}

function RepoResult({ report }: { report: RepoReport }) {
  const findings = report.skills.flatMap((skill) => skill.findings);
  const levels = (["critical", "high", "medium", "low"] as Severity[])
    .map((level) => [
      level,
      findings.filter((finding) => finding.severity === level).length,
    ] as const)
    .filter(([, count]) => count > 0);

  const firstMatch = report.skills.findIndex(
    (skill) => skill.findings.length > 0,
  );

  return (
    <div className="results repo-results" aria-live="polite">
      <p className="result-kicker">Repository review</p>
      <div className="result-head">
        <div>
          <h3 className="result-title">{report.repo.label}</h3>
          <p>{report.summary}</p>
        </div>
        <div className="result-stats">
          <div>
            <b>{report.counts.skills}</b>
            <span>of {report.counts.total} candidate files</span>
          </div>
          <div>
            <b>{findings.length}</b>
            <span>{findings.length === 1 ? "rule match" : "rule matches"}</span>
          </div>
        </div>
      </div>
      <div className="result-meta">
        {!!report.repo.language && <span>{report.repo.language}</span>}
        {report.repo.stars > 0 && <span>{report.repo.stars} stars</span>}
        <span>Pinned public tree</span>
        {levels.length ? (
          levels.map(([level, count]) => (
            <span className={`level level-${level}`} key={level}>
              {count} {level}
            </span>
          ))
        ) : (
          <span className="level level-none">No matches</span>
        )}
      </div>
      <details className="read-method">
        <summary>How this was read</summary>
        <ul>
          {report.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </details>
      {report.counts.skipped > 0 && (
        <p className="result-note">
          {report.counts.skipped} more file
          {report.counts.skipped === 1 ? " was" : "s were"} not read: the list is
          capped at 8 and individual files over 64 KB are skipped.
        </p>
      )}
      <div className="skill-list">
        {report.skills.map((skill, index) => (
          <Skill
            key={skill.path}
            skill={skill}
            open={index === (firstMatch === -1 ? 0 : firstMatch)}
          />
        ))}
      </div>
    </div>
  );
}

export default function Results({
  result,
}: {
  result:
    | ReturnType<typeof scan>
    | RepoReport
    | { kind: "document"; document: SkillReport };
}) {
  if (result.kind === "document")
    return (
      <div className="results repo-results" aria-live="polite">
        <p className="result-kicker">Skill review</p>
        <Skill skill={result.document} open />
      </div>
    );
  if (result.kind === "repo") return <RepoResult report={result} />;
  return (
    <div className="results" aria-live="polite">
      <p className="result-kicker">Detailed scan report</p>
      <h3>What it does</h3>
      <p>{result.analysis.what}</p>
      {!!result.analysis.declarations?.length && (
        <details>
          <summary>Declared tools and inputs</summary>
          <ul>
            {result.analysis.declarations.map((text, index) => (
              <li key={index}>{text}</li>
            ))}
          </ul>
        </details>
      )}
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
      {result.findings.map((finding, index) => (
        <article
          className="finding"
          key={`${finding.rule}-${index}`}
          data-severity={finding.severity}
        >
          <small className="finding-label">
            {finding.severity} · {finding.rule}
          </small>
          <h3>{finding.title}</h3>
          <code>{finding.where}</code>
          <pre>
            <code>{finding.evidence}</code>
          </pre>
          <p>{finding.why}</p>
          <p>{action(finding.severity)}</p>
        </article>
      ))}
    </div>
  );
}
