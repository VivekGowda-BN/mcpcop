# MCPcop: start here

This folder is the whole project: the skill (done and tested) plus a build brief for the website and MCP tester.

## What you do
1. Put this folder where you keep projects and open it in your AI IDE (Antigravity, Cursor, Claude Code, Codex...).
2. Install **Ponytail** and **Graphify** for that agent. One-command option: `uvx reposeed@latest init` (needs `uv`). Check its README first.
3. Open a new chat and paste everything in `PROMPT.md`.
4. When the site is built, record the demo video (`site/VIDEO_PLAN.md`) and put it in `site/public/`.
5. Replace every `TODO` (GitHub owner/repo, contact email, per-agent install lines) in `README.md`, `SECURITY.md`, `LICENSE` and `site/lib/content.ts`.
6. Push to GitHub. Deploy `site/` on Vercel (set Root Directory to `site`).

## Map
| Path | What |
|---|---|
| skills/ | The three skills + detection rules. Ready. |
| examples/ | Sample inputs + expected results |
| install.sh, install.ps1 | Installers |
| README.md | The GitHub README |
| site/ | Website specs (PRD, DESIGN, TECH_SPEC, TESTER_SPEC, VIDEO_PLAN) |
| AGENTS.md, CLAUDE.md | Rules for every agent |
| PROMPT.md | The prompt to paste |
