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

- it fetches the six runtime files as one archive and extracts them into `.agents/skills`;
- it does not execute downloaded code and does not overwrite existing skill files;
- when it finishes, ask the agent: **“Use /mcp-audit on my MCP config.”**

From a checkout, the same three skills install with:

```sh
git clone https://github.com/VivekGowda-BN/mcpcop.git
cd mcpcop
sh install.sh --target .agents/skills
```

Set `--target` to the directory your agent documents for skills. With no target the installer uses `~/.claude/skills`. On Windows use `.\install.ps1 -Target ".agents\skills"`. The checkout installers replace existing copies of the three named skills. Start a new agent session if it does not pick them up automatically.

## The three commands

| Command | When to use it | What you get |
| --- | --- | --- |
| `/mcp-audit` | Before enabling or updating an MCP server | A plain-language read of what the server can do, how it starts, a static risk score and findings with rule IDs, locations, evidence and explanations. |
| `/use-best <task>` | Before giving an agent a task | A proposed tool set: what to use, what needs approval, and what to skip. |
| `/context-budget` | When deciding which definitions to keep loaded | Estimated token costs by server and a list of the heaviest tools. The estimate is characters ÷ 4, not a model-specific token count. |

## What the tester explains

The tester is not only a score. Every result starts with **What it does**, then **How it was checked** and **What it can touch** before it lists matched rules:

- **What it does** groups the definitions by capability — files, commands, network, Git, databases, cloud, messaging, payments, credentials and more — and names the tools behind each group.
- **How it was checked** shows the transport or launch command, states that no tool was called, and separates static checks from runtime behavior.
- **What it can touch** gives the permission surface in plain words, with the matching tool names.
- **Risk score** follows that explanation, with the exact evidence and a next action for each finding.

Three input modes:

- **Paste JSON:** paste a tool list or MCP config, or select an example, then **Scan**. Analysis happens in the browser; the pasted input is not uploaded.
- **Server URL:** enter a public HTTPS MCP endpoint. The server-side route initializes a session and lists tool definitions; it does not authenticate, follow redirects, launch stdio programs or call tools. For private or authenticated servers, paste the tool list instead.
- **GitHub repo:** paste a public GitHub repository URL, optionally with a `/tree/<branch>/<path>` link. MCPcop reads the repository tree and up to eight `SKILL.md` files, then explains each skill’s description, instructions, documented commands and referenced files. Individual files over 64 KB are skipped and the GitHub API rate limit applies. It does not clone, install or run the repository, and private repositories are not supported.

## Verify without connecting to a server

Use Python 3 for the audit and budget scripts. The scripts use the standard library and run locally.

```sh
python skills/mcp-audit/scripts/audit_mcp.py examples/poisoned-tools.json
python skills/mcp-audit/scripts/audit_mcp.py examples/clean-tools.json
python skills/mcp-audit/scripts/audit_mcp.py examples/risky-mcp.json
```

The expected scores are **100**, **0** and **36**, respectively. The risky config matches `CFG-001`, `CFG-002` and `CFG-003`. Add `--json` for machine-readable findings. To try budgeting, run `python skills/context-budget/scripts/budget.py examples/clean-tools.json` (expected: approximately 113 tokens across two tools).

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
