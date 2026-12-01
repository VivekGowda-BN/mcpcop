import {
  checks,
  commands,
  comparison,
  copy,
  faq,
  navigation,
  project,
  steps,
} from "../lib/content";
import Copy from "./Copy";
import Terminal from "./Terminal";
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
        {project.github && <a href={project.github}>GitHub</a>}
      </nav>
      <a className="button nav-tester" href="/tester">Open tester ↗</a>
    </header>
  );
}
export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-copy"><small className="kicker"><img src="/mcpcop-logo.png" width="22" height="22" alt=""/>MCPcop / Field notes</small>
      <h1>{project.title}</h1>
      <p>{project.intro}</p>
      <div className="actions">
        <a className="button" href="/tester">
          Try the tester ↗
        </a>
        <a className="text-link" href="#commands">Explore commands</a>
        {project.github && <a href={project.github}>Star on GitHub</a>}
      </div>
      </div>
      <CaseFile />
      <div className="colophon"><span>Independent, open-source software</span><span>Python 3 · MIT license</span></div>
    </section>
  );
}
export function Problem() {
  const [label, title, text] = copy.problem;
  return (
    <section id="problem">
      <div>
      <small>{label}</small>
      <h2>{title}</h2>
      <p>{text}</p>
      </div>
    </section>
  );
}
export function Commands() {
  return (
    <section id="commands">
      <small>02 / Command reference</small>
      <h2>{copy.commands[1]}</h2>
      {commands.map(([name, desc, example],i) => (
        <article id={`chapter-${i+1}`} className="chapter" key={name}>
          <div><small>0{i+1} / {["Inspect","Select","Weigh"][i]}</small>
          <h3>
            <code>{name}</code>
          </h3>
          <p>{desc}</p></div>
          <Terminal command={name} output={example} />
        </article>
      ))}
    </section>
  );
}
export function Checks() {
  return (
    <section>
      <h2>{copy.checks[0]}</h2>
      <div className="grid">
        {checks.map(([name, desc]) => (
          <article className="panel" key={name}>
            <h3>{name}</h3>
            <p>{desc}</p>
          </article>
        ))}
      </div>
      <p>{copy.checks[1]}</p>
    </section>
  );
}
export function HowItWorks() {
  const [label, title, text] = copy.how;
  return (
    <section id="how">
      <small>{label}</small>
      <h2>{title}</h2>
      <ol>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p>{text}</p>
    </section>
  );
}
export function Limits() {
  return (
    <section className="panel">
      <h2>{copy.limits[0]}</h2>
      <p>{copy.limits[1]}</p>
    </section>
  );
}
export function Install() {
  const [label, title, intro, after] = copy.install;
  return (
    <section id="install">
      <small>{label}</small>
      <h2>{title}</h2>
      <p>{intro}</p>
      <Copy showCommand />
      <p><a href={project.bundle} download>Download the archive separately ↓</a></p>
      <p>{after}</p>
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
        {project.github && (
          <>
            <a href={project.github}>GitHub</a>
            <a href={`${project.github}/releases`}>Releases</a>
            <a href={`${project.github}/issues`}>Issues</a>
          </>
        )}
      </nav>
      <p>{copy.privacy}</p>
      <Copy />
    </footer>
  );
}
