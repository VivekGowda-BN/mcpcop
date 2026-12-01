<img src="site/public/mcpcop-logo.png" alt="MCPcop shield and star" width="64" height="64">

# MCPcop

Review an MCP server before giving an AI coding agent access to its tools. MCPcop includes **three local agent skills** and a **web tester** for inspecting tool definitions and configuration. It never invokes server tools during inspection.

![MCPcop homepage showing the example audit, matched rules and link to the tester](docs/images/home.webp)

## The three commands

| Command | When to use it | What you get |
| --- | --- | --- |
| `/mcp-audit` | Before enabling or updating an MCP server | A static risk score and findings with rule IDs, locations, evidence and explanations. |
| `/use-best <task>` | Before giving an agent a task | A proposed tool set: what to use, what needs approval, and what to skip. |
| `/context-budget` | When deciding which definitions to keep loaded | Estimated token costs by server and a list of the heaviest tools. The estimate is characters ÷ 4, not a model-specific token count. |

## Install the skills

Use Python 3 for the audit and budget scripts. The scripts use the standard library and run locally. From a checkout:

```sh
git clone https://github.com/VivekGowda-BN/mcpcop.git
cd mcpcop
sh install.sh --target ~/.agents/skills
```

Set `--target` to the directory your agent documents for skills. With no target the installer uses `~/.claude/skills`. On Windows use `.\install.ps1 -Target "$HOME\.agents\skills"`. The checkout installers replace existing copies of the three named skills. Start a new agent session after installation.

**Alternative:** on the running website, **Install → Copy install command** gives you a Bash one-liner that downloads the six runtime files as one archive and extracts them into the current project's `.agents/skills`. It does not execute downloaded code or overwrite existing skill files.

### Verify without connecting to a server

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

Open [the homepage](http://localhost:3000) or [the tester](http://localhost:3000/tester). The case files on the homepage open their corresponding examples directly in the tester.

![Dedicated tester showing a completed scan of the clean example](docs/images/tester.webp)

- **Paste JSON:** paste a tool list or MCP config, or select an example, then **Scan**. Analysis happens in the browser; the pasted input is not uploaded.
- **Server URL:** enter a public HTTPS MCP endpoint. The server-side route initializes a session and lists tool definitions; it does not authenticate, follow redirects, launch stdio programs or call tools. For private or authenticated servers, paste the tool list instead.
- **Interpret the result:** review each match before enabling a server. “No issues found by these checks” is not a security guarantee. Static analysis cannot see future changes or attacks in runtime tool output. Use agent permissions and human approval for sensitive actions.

## Development

`skills/mcp-audit/rules/risk-rules.json` is the shared rule source. The predev, prebuild and pretest scripts sync it and the example fixtures into `site/`. Change the source file, add a fixture, and update `examples/expected.json` rather than editing generated copies.

From `site/`, run `npm test` for parity and security checks and `npm run build` for the production build. For browser checks, start the build with `npm run start -- --hostname 127.0.0.1 --port 3197` and run `npm run test:browser` in another terminal with Chrome installed.

See [the tester spec](site/TESTER_SPEC.md) for inspection limits and threat boundaries, [the security policy](SECURITY.md) for reporting issues, and [LICENSE](LICENSE) for the project license.
