import {
  checks,
  commands,
  comparison,
  copy,
  faq,
  navigation,
  project,
} from "../lib/content";
import Copy from "./Copy";
import Spotlight from "./Spotlight";
import CaseFile from "./CaseFile";
export { Recording } from "./Recording";
export function Navbar() {
  return (
    <header>
      <a className="brand" href="/">
        <img src="/mcpcop-logo.png" width="34" height="34" alt="" />MCPcop
      </a>
      <nav aria-label="Sections">
        {navigation.map(([id, text]) => (
          <a key={id} href={`/#${id}`}>
            {text}
          </a>
        ))}
      </nav>
      <a className="button nav-tester" href="/tester">Open tester ↗</a>
    </header>
  );
}
export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-copy">
        <small className="eyebrow">MCP INSPECTION LAB</small>
        <h1>Inspect before<br/>you <em>connect.</em></h1>
        <p>{project.intro}</p>
        <div className="actions">
          <a className="button" href="/tester">
            Open inspection desk ↗
          </a>
          <a className="text-link" href="#install">Install in one line</a>
        </div>
      </div>
      <CaseFile />
      <div className="colophon">
        <span>01 / Repository</span><span>02 / MCP endpoint</span><span>03 / Skill file</span>
      </div>
    </section>
  );
}
export function Explainer() {
  const { label, title, intro, checksTitle, stepsTitle, steps, note } =
    copy.explainer;
  return (
    <section id="how" className="explainer">
      <div className="explainer-intro">
        <small>{label}</small>
        <h2>{title}</h2>
        <p>{intro}</p>
        <p className="desk-note">{note}</p>
        <p className="limits-note">
          <strong>{copy.limits[0]}</strong> {copy.limits[1]}
        </p>
      </div>
      <div className="explainer-body">
        <h3>{checksTitle}</h3>
        <div className="grid">
          {checks.map(([name, desc]) => (
            <article className="panel" key={name}>
              <h4>{name}</h4>
              <p>{desc}</p>
            </article>
          ))}
        </div>
        <h3>{stepsTitle}</h3>
        <ol className="steps">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
export function Commands() {
  return (
    <section id="commands">
      <small>02 / Command reference</small>
      <h2>{copy.commands[1]}</h2>
      <div className="command-grid">{commands.map(([name, desc, example], i) => (
        <Spotlight className="chapter" key={name}>
            <small>
              0{i + 1} / {["Select", "Inspect", "Budget"][i]}
            </small>
            <h3>
              <code>{name}</code>
            </h3>
            <p>{desc}</p>
          <pre>{example.replace("Try: ", "")}</pre>
        </Spotlight>
      ))}</div>
    </section>
  );
}
export function Install() {
  return (
    <section id="install">
      <div><small>01 / INSTALLATION</small>
        <h2>One command.<br/>Your agent.</h2>
        <p>Run this in your project terminal with Node.js and npm. It installs three portable skills; the scan and budget helpers use Python 3.</p>
      </div>
      <div><Copy />
        <p>Ask your agent to use <code>mcp-audit</code>, <code>use-best</code> or <code>context-budget</code>. For OpenCode’s named slash commands, use the <a href="/mcpcop-skills.tgz" download>OpenCode bundle</a>: extract it into your project’s <code>.opencode/</code> folder.</p>
      </div>
    </section>
  );
}
export function Compare() {
  return (
    <section>
      <h2>{copy.compare}</h2>
      <div className="tablewrap" tabIndex={0} aria-label="Comparison table">
        <table>
          <thead>
            <tr>
              {copy.columns.map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.map(([name, ...cells]) => (
              <tr key={name}>
                <th>{name}</th>
                {cells.map((c) => (
                  <td key={c}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function Faq() {
  return (
    <section id="faq">
      <h2>{copy.faq}</h2>
      {faq.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
export function Footer() {
  return (
    <footer>
      <a className="brand" href="/"><img src="/mcpcop-logo.png" width="28" height="28" alt=""/>MCPcop</a>
      <nav aria-label="Project resources">
        <a href="/tester">Tester</a>
        <a href="/#install">Install</a>
        <a href="/LICENSE.txt">License</a>
        <a href="/SECURITY.txt">Security policy</a>
      </nav>
      <p>{copy.privacy}</p>
      <a href="/#install">Install skills ↑</a>
    </footer>
  );
}
