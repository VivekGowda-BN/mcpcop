<img src="site/public/mcpcop-logo.png" alt="MCPcop shield and star" width="64" height="64">

# MCPcop

Review what an MCP server or an agent-skill repository can do before you give an AI coding agent access to it. MCPcop includes **three local agent skills** and a **web tester** that explains a tool list, a server config, a public MCP endpoint or a public GitHub repository in plain language. It never calls server tools and never runs repository code.

[**Open the live tester ↗**](https://mcpcop.vercel.app/tester) · [Homepage](https://mcpcop.vercel.app/) · [Copy the install command](https://mcpcop.vercel.app/#install)

## 🧰 Tech stack

| Website | Local skills | Hosting |
| --- | --- | --- |
| ![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?logo=tailwindcss&logoColor=38BDF8) | ![Python 3](https://img.shields.io/badge/Python_3-3776AB?logo=python&logoColor=white) | [![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)](https://mcpcop.vercel.app/) |

## 📸 Screenshots

[![Homepage with the risky configuration example and its three matched rules](docs/images/home.webp)](https://mcpcop.vercel.app/)

<details>
<summary>Audit result: tool capabilities, evidence and risk score</summary>

[![Tester explaining the bundled poisoned tool list before showing its 100/100 score](docs/images/tester.webp)](https://mcpcop.vercel.app/tester?example=poisoned-tools)

</details>

## Install in one line

Under [**Install → Copy install command**](https://mcpcop.vercel.app/#install), copy the Bash line into your AI agent or terminal (Git Bash on Windows) inside the project you want to review:

- it fetches one archive and extracts the skills and slash commands into `.opencode/`;
- it does not execute downloaded code; re-running it replaces MCPcop’s own files;
- when it finishes, open OpenCode and type **`/bestskillmcp`** followed by a task;

From a checkout, the same skills and commands install with:

```sh
git clone https://github.com/VivekGowda-BN/mcpcop.git
cd mcpcop
sh install.sh
```

On Windows, if script execution is restricted, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1`. Both checkout installers default to the user's `~/.config/opencode/skills` and sibling `commands` directory. For project-only installation, use `--target .opencode/skills` (PowerShell: `-Target .opencode/skills`). Checkout installers replace MCPcop's named files.

## The three commands

| Command | When to use it | What you get |
| --- | --- | --- |
| `/bestskillmcp [task]` | Start or continue a task | Selects and applies relevant installed skills without a chain of slash commands. |
| `/scanskillmcp [URL or file]` | Before enabling a skill, MCP or plugin | Static review of purpose, technical mechanism, security matches, severity and suggested use. `/skillmcpscan` is an alias. |
| `/contextskillmcp [task]` | Estimate the current task | A table of selected and used skills/tools, input-token estimates, usage units and fees where pricing is known. Context occupancy and available plan usage are shown separately. |

**Try these in OpenCode** from this checkout:

```text
/bestskillmcp review the navigation in site/app/page.tsx
/contextskillmcp
/scanskillmcp examples/risky-mcp.json
/scanskillmcp https://github.com/VivekGowda-BN/mcpcop
```

The scan accepts the current conversation's target when invoked without arguments. In a terminal, `python skills/mcp-audit/scripts/scan.py <URL-or-file> --human` shows source excerpts; the agent gets a filtered interpretation. The budget uses supplied or verified unit prices, never assumes an unknown service is free, and only computes a task's share of a five-hour or daily plan when the provider's limit is known in compatible units.

### Hands-on test

After installing, open a new OpenCode session in this checkout and run:

```text
/bestskillmcp review the navigation markup for accessibility; do not edit files.
```

Expected: a **Selected for this task** list naming the installed skills it will use (for example `frontend-ui-engineering`), followed by the review. It should not ask you to run another slash command.

```text
/scanskillmcp examples/risky-mcp.json
```

Expected: **MCP launch configuration**, the purpose and mechanism, then `CFG-001`, `CFG-002` and `CFG-003` with severities. Treat the matches as static evidence, not proof of an exploit. The alias `/skillmcpscan examples/risky-mcp.json` gives the same review.

```text
/contextskillmcp Estimate the tokens for inspecting examples/risky-mcp.json
```

Expected: a table with item, kind, status, estimated input tokens, quantity/unit and service fee. Locally computed items may say `Free`; unknown prices or plan quotas must say unavailable, not zero. In an active OpenCode session the helper also tries to report the last measured model input and any account meters exposed by the provider.

If a command is not listed, confirm the files are in `~/.config/opencode/commands/` (or the project's `.opencode/commands/`) and start a new session. On Windows, use `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1` when script execution is restricted.

## What the tester explains

The tester is not only a score. Every result starts with **What it does**, then **How it was checked** and **What it can touch** before it lists matched rules:

- **What it does** groups the definitions by capability — files, commands, network, Git, databases, cloud, messaging, payments, credentials and more — and names the tools behind each group.
- **How it was checked** shows the transport or launch command, states that no tool was called, and separates static checks from runtime behavior.
- **What it can touch** gives the permission surface in plain words, with the matching tool names.
- **Risk score** follows that explanation, with the exact evidence and a next action for each finding.

Two input modes:

- **Paste JSON / skill:** paste a tool list, MCP config, plugin/package manifest or a `SKILL.md` document, or select an example, then **Scan**. Analysis happens in the browser; the pasted input is not uploaded.
- **Server URL:** enter a public HTTPS MCP endpoint. The server-side route initializes a session and lists tool definitions; it does not authenticate, follow redirects, launch stdio programs or call tools. For private or authenticated servers, paste the tool list instead.
- **GitHub URLs use the same Public URL field**: paste a public repository, `/tree/<branch>/<path>` or `/blob/<branch>/<file>` link. MCPcop checks up to eight skill instructions, plugin/package manifests or README files, with evidence and severity for matched rules. Individual files over 64 KiB are skipped; private repositories and runtime code analysis are unsupported.

## Verify without connecting to a server

Use Python 3 for the audit and budget scripts. The scripts use the standard library and run locally.

```sh
python skills/mcp-audit/scripts/audit_mcp.py examples/poisoned-tools.json
python skills/mcp-audit/scripts/audit_mcp.py examples/clean-tools.json
python skills/mcp-audit/scripts/audit_mcp.py examples/risky-mcp.json
```

The expected scores are **100**, **0** and **36**, respectively. The risky config matches `CFG-001`, `CFG-002` and `CFG-003`. Add `--json` for machine-readable findings. To try budgeting, run `python skills/context-budget/scripts/budget.py examples/clean-tools.json` (expected: approximately 113 tokens across two tools).

In a standalone terminal, supply the model window yourself. For example, `python skills/context-budget/scripts/budget.py examples/clean-tools.json --limit 16000 --used 4000` reports **~0.71%** for the tool definitions and **25%** for the supplied input usage. These example values are not an account quota. Loaded tools may already be included in input usage; the report does not add them twice. No paid MCP or API key is required.

## Run the website and tester

From the project root, with Node.js 24, npm, Python 3 and `tar` available:

```sh
cd site
npm ci
npm run dev
```

Open [the homepage](http://localhost:3000) or [the tester](http://localhost:3000/tester). The case files on the homepage open their corresponding examples directly in the tester. The GitHub repo mode calls the public GitHub API from the local server; no token is required or read.

Interpret the result before enabling a server. “No issues found by these checks” is not a security guarantee. Static checks cannot see future changes or attacks in runtime tool output. Use narrow agent permissions and human approval for sensitive actions.

## Development

`skills/mcp-audit/rules/risk-rules.json` is the shared rule source. The predev, prebuild and pretest scripts sync it and the example fixtures into `site/`. Change the source file, add a fixture, and update `examples/expected.json` rather than editing generated copies.

From `site/`, run `npm test` for parity, analysis and repository-parser checks, and `npm run build` for the production build. For browser checks, start the build with `npm run start -- --hostname 127.0.0.1 --port 3197` and run `npm run test:browser` in another terminal with Chrome installed.

See [the tester spec](site/TESTER_SPEC.md) for inspection limits and threat boundaries, [the security policy](SECURITY.md) for reporting issues, and [LICENSE](LICENSE) for the project license.
