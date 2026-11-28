# MCPcop

A skill for AI coding agents that checks MCP servers for security problems, picks the right tools for each task, and shows how much context your tools use.

Works with Claude Code, Cursor, Antigravity, and other agents that support skills (`SKILL.md`).

## Commands
| Command | What it does |
|---|---|
| `/mcp-audit` | Scans an MCP server's tools or your MCP config for hidden instructions, prompt injection patterns, risky permissions and exposed secrets |
| `/use-best <task>` | Chooses the smallest set of safe tools for the task, marks which need approval, and lists what it skips |
| `/context-budget` | Estimates how much context your MCP tools use and what to remove |

## Install
```bash
git clone https://github.com/TODO-OWNER/mcpcop.git
cd mcpcop
./install.sh                     # Claude Code: ~/.claude/skills
./install.sh --target ~/some/skills/folder   # any other agent: copy the three skills there
```
Windows (PowerShell): `./install.ps1` or `./install.ps1 -Target C:\path\to\skills`

Check your agent's docs for where it reads skills from, then pass that folder as the target.
TODO (owner): once tested, add one-line install commands for each agent here.

## Try it
```bash
python skills/mcp-audit/scripts/audit_mcp.py examples/poisoned-tools.json
python skills/mcp-audit/scripts/audit_mcp.py examples/clean-tools.json
python skills/mcp-audit/scripts/audit_mcp.py examples/risky-mcp.json
```
Needs only Python 3. No dependencies, no network, nothing is sent anywhere.

## What MCPcop can and cannot do
- It runs **static checks** on tool definitions and config. It is one layer of defense, not a sandbox.
- "No issues found" does not mean "safe". It means these checks found nothing.
- It cannot see attacks that appear later in tool **outputs**, or a server that changes after you reviewed it.
- A skill cannot force an agent to obey it. For hard limits, also use your agent's permission settings and keep human approval on sensitive actions.
- Roadmap ideas: hash-pinning tool definitions to detect changes, a pre-install hook.

## Website
`site/` has the project website brief, including an in-browser MCP tester.

## Contributing rules
Detection rules live in `skills/mcp-audit/rules/risk-rules.json`. The script and the website both read this one file. Add a rule there, plus an example that triggers it.

License: MIT (see LICENSE). Security issues: see SECURITY.md.
