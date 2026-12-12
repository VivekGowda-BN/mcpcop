import {
  checks,
  commands,
  copy,
  faq,
  navigation,
  project,
  steps,
} from "../lib/content";
import CaseFile from "./CaseFile";
import Copy from "./Copy";

export function Navbar() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="/" aria-label="MCPcop home">
          <span>MCP</span><span className="brand-cop">cop</span>
        </a>
        <nav className="section-nav" aria-label="Sections">
          {navigation.map(([id, text]) => (
            <a key={id} href={`/#${id}`}>
              {text}
            </a>
          ))}
        </nav>
        <a className="button button-ink header-action" href="/tester">
          Open tester
        </a>
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero-section">
      <div className="shell hero">
        <div className="hero-copy">
          <p className="kicker">Static review for agent tools</p>
          <h1>Read what your agent is agreeing to.</h1>
          <p className="lede">{project.intro}</p>
          <div className="actions">
            <a className="button button-primary" href="/tester">
              Open the tester
            </a>
            <a className="button button-ghost" href="#install">
              Install the skills
            </a>
          </div>
          <p className="hero-note">
            Works with OpenCode, Cursor, Claude Code, Antigravity, and Grok
            Build.
          </p>
        </div>
        <CaseFile />
      </div>
    </section>
  );
}

export function Install() {
  return (
    <section id="install">
      <div className="shell split">
        <div className="section-copy">
          <p className="kicker">Install</p>
          <h2>Install the three skills.</h2>
          <p>
            Run this in the project where you want the agent to work. The
            command copies plain SKILL.md files into the client&rsquo;s project
            folder.
          </p>
          <div className="notes">
            <p>
              <strong>Node.js and npm are required.</strong> The scan and budget
              helpers also need Python 3.
            </p>
            <p>
              <strong>OpenCode users can add the slash aliases.</strong> The
              bundle adds <code>/bestskillmcp</code>, <code>/scanskillmcp</code>,{" "}
              <code>/skillmcpscan</code>, and <code>/contextskillmcp</code>.
            </p>
          </div>
        </div>
        <div>
          <Copy />
          <p className="installer-footnote">
            Using OpenCode? Download the{" "}
            <a href="/mcpcop-skills.tgz" download>
              command bundle
            </a>{" "}
            and extract it into <code>.opencode/</code>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Commands() {
  return (
    <section id="commands">
      <div className="shell">
        <div className="section-head">
          <div>
            <p className="kicker">Commands</p>
            <h2>Three commands, one review loop.</h2>
          </div>
          <p>
            The named slash commands are OpenCode&rsquo;s. The same three skills
            work in other clients; invoke them by name.
          </p>
        </div>
        <div className="command-list">
          {commands.map(([name, desc, example]) => (
            <article className="command-row" key={name}>
              <h3>
                <code>{name}</code>
              </h3>
              <p>{desc}</p>
              <code className="command-example">
                {example.replace("Try: ", "")}
              </code>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Explainer() {
  return (
    <section id="how">
      <div className="shell split">
        <div className="section-copy">
          <p className="kicker">How it reviews</p>
          <h2>What the review covers.</h2>
          <p>
            An MCP server, skill, or plugin can add instructions, files, network
            calls, and commands to your agent. MCPcop reads the declarations; it
            does not run them.
          </p>
          <p className="limits">
            <strong>Where the checks stop.</strong> Static checks cannot see
            runtime output, later changes, or behavior that only appears after a
            tool call. A clean result means no issues were found by these
            checks, not that an integration is safe.
          </p>
        </div>
        <div>
          <h3 className="list-title">What it checks</h3>
          <div className="checks">
            {checks.map(([name, desc]) => (
              <article className="check" key={name}>
                <h4>{name}</h4>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <h3 className="list-title">Your review loop</h3>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq">
      <div className="shell faq-layout">
        <div>
          <p className="kicker">FAQ</p>
          <h2>Common questions.</h2>
          <p>
            The checks are useful, but they are not a guarantee. Read the
            findings and keep sensitive actions behind approval.
          </p>
        </div>
        <div className="faq-list">
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-top">
          <div>
            <a className="brand" href="/" aria-label="MCPcop home">
              <span>MCP</span><span className="brand-cop">cop</span>
            </a>
            <p>
              Static checks for MCP servers, skills, and plugins. Nothing is
              executed.
            </p>
          </div>
          <nav aria-label="Project resources">
            <a href="/tester">Tester</a>
            <a href="/#install">Install</a>
            <a href="/LICENSE.txt">License</a>
            <a href="/SECURITY.txt">Security policy</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>{copy.privacy}</span>
          <span>Built for agents that read files before they run them.</span>
        </div>
      </div>
    </footer>
  );
}
