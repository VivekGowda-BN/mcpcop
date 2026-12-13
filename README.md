# MCPcop

MCPcop helps you decide what to enable in a coding agent. **Audit** a skill, plugin, or Model Context Protocol (MCP) server before connecting it; **select** the installed skills that fit your task; and **estimate** how much of the model’s context those definitions will use.

[Try the web tester](https://mcpcop.vercel.app/tester) · [Install](#install) · [Try a real example](#try-a-real-example) · [Project structure](#project-structure) · [MIT license](LICENSE)

[![MCPcop homepage hero: the GitHub MCP Server snapshot shows zero rule matches in eight of 25 candidate files at a pinned revision.](docs/images/home.webp)](https://mcpcop.vercel.app/)

## The three skills

| Skill | OpenCode command | What it does |
| --- | --- | --- |
| [mcp-audit](skills/mcp-audit/SKILL.md) | `/scanskillmcp <URL or file>` | Reads declarations and explains what the integration says it does. A match names the rule and the component, field, or line to review. `/skillmcpscan` is an alias. |
| [use-best](skills/use-best/SKILL.md) | `/bestskillmcp <task>` | Compares your task with the skills already available to your agent. It names the smallest useful set, explains why each one fits, then applies them in the same conversation. |
| [context-budget](skills/context-budget/SKILL.md) | `/contextskillmcp [task]` | Reports selected and used items, estimated input tokens, and service fees when prices are known. It keeps estimates separate from measured usage and leaves unknown prices or quotas unknown. |

## Install

From the project where you use your agent, run this with **Node.js, npm, and Git** installed:

```sh
npx skills add https://mcpcop.vercel.app/mcpcop.git --agent opencode cursor claude-code antigravity grok --copy -y
```

This copies all three skills into the project for **OpenCode, Cursor, Claude Code, Antigravity, and Grok Build**. For just one client, keep its name after `--agent`, or [copy a command for your client](https://mcpcop.vercel.app/#install). Ask your agent to use the skill by name. The local audit and budget helpers require Python 3; the web tester needs no installation.

<details>
<summary><strong>OpenCode: install the slash commands too</strong></summary>

The skills CLI installs skill definitions. For the four slash command names above, download the [OpenCode bundle](https://mcpcop.vercel.app/mcpcop-skills.tgz) and extract its `commands/` and `skills/` folders into your project’s `.opencode/` directory. Start a new OpenCode session.

Alternatively, install from a checkout:

```sh
git clone https://mcpcop.vercel.app/mcpcop.git
cd mcpcop
sh install.sh
```

On Windows, use `.\install.ps1` instead of `sh install.sh`. The scripts replace MCPcop’s named skills and commands under `~/.config/opencode/`. To install in the checkout only, use `sh install.sh --target .opencode/skills` or `.\install.ps1 -Target .opencode/skills`.

</details>

## Try a real example

From a checkout, inspect the [sample MCP launch configuration](examples/risky-mcp.json) with Python. This reads the JSON without starting the configured servers:

```sh
python skills/mcp-audit/scripts/audit_mcp.py examples/risky-mcp.json
```

The report returns **36/100 · Medium risk**. It found three matches: `CFG-001` (medium), `CFG-002` (high), and `CFG-003` (medium). The score is the sum of their rule weights: **8 + 20 + 8**. It is not a probability. Compare the result with the [expected output](examples/expected.json), or add `--json` for machine-readable findings.

In OpenCode, try `/scanskillmcp examples/risky-mcp.json` for the plain-language review. The skill uses `scan.py` to explain the matches, scope, and suggested use; `audit_mcp.py` is the scored JSON audit shown above.

Two other ways to try the toolkit:

- **Select skills:** `/bestskillmcp review the navigation for keyboard accessibility` shows which installed skills fit and proceeds with the review.
- **Estimate context offline:** `python skills/context-budget/scripts/budget.py examples/clean-tools.json --limit 16000 --used 4000` estimates **113 tokens** for two tool definitions, about **0.71%** of the supplied window. It reports the supplied **4,000 / 16,000 (25%)** separately because that usage may already include the definitions.

## What the web tester reads

| Input | What happens |
| --- | --- |
| Public GitHub repository, directory, or supported file | The server reads candidate skill instructions, manifests, or README files from GitHub. Repository scans cover up to eight files, up to 64 KiB each. The homepage cards show dated, pinned snapshots with their coverage. |
| Public HTTPS MCP endpoint | The inspector requests metadata and lists tool definitions. It does not authenticate, follow redirects, or invoke a server tool. For a private server, audit a saved tools list locally. |
| Local Markdown skill file | Your browser checks a non-empty `.md` file up to 64 KiB. The file is not uploaded. |

The [shared rules](skills/mcp-audit/rules/risk-rules.json) check patterns such as instruction overrides, hidden content, hardcoded credentials, and risky launch settings. A finding is evidence to inspect; **“No issues found by these checks”** applies only to what was read. Static inspection cannot tell you how a tool will behave at runtime.

## Project structure

```text
skills/                      Installable agent skills
  mcp-audit/
    SKILL.md                 Agent workflow for reviewing a target
    rules/risk-rules.json    Rule definitions shared by Python and the website
    scripts/                 scan.py (review) and audit_mcp.py (scored audit)
  use-best/SKILL.md          Skill selection workflow
  context-budget/
    SKILL.md                 Task and tool-definition budgeting workflow
    scripts/                 budget.py and task_report.py
commands/                    OpenCode slash commands and the scan alias
examples/                    Sample inputs and expected audit results
site/                        Next.js / TypeScript website and tester
  app/                       Pages and public inspection API routes
  components/                Navbar, snapshot cards, installer, and tester UI
  lib/                       Scanning, analysis, and bounded network reads
  scripts/                   Sync rules, examples, and the downloadable bundle
  tests/                     Scanner parity, transport, rendering, and browser checks
docs/                        Screenshots and the results walkthrough (PPTX and PDF)
install.sh, install.ps1      Checkout installers for OpenCode
```

## Develop and contribute

With Node.js 24, npm, Python 3, and `tar` available:

```sh
cd site
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the [local tester](http://localhost:3000/tester). To change detection behavior, edit the shared rule file under `skills/`, add or update an example, and record its expected result in `examples/expected.json`. The website syncs these source files before tests and builds.

From `site/`, run `npm test` and `npm run build`. For the browser suite, serve the build with `npm run start -- --hostname 127.0.0.1 --port 3197`, then run `npm run test:browser` in another terminal with Chrome installed.

[Tester specification](site/TESTER_SPEC.md) · [How results are produced (PDF)](docs/MCPcop-how-results-are-produced.pdf) · [Security policy](SECURITY.md) · [Changelog](CHANGELOG.md)
