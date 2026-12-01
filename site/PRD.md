# MCPcop website: content and sections

**Job of the site:** explain the MCPcop GitHub repo (like a good open-source project site), let visitors test an MCP server in the page, and get them to install the skill and star the repo.
**Audience:** developers who use AI coding agents and install MCP servers.
**Tagline:** The security and routing layer for AI coding agents.
Copy is proposed. Plain words, sentence case, buttons say exactly what they do. Never fake reviews, numbers or guarantees.

## Nav
MCPcop (logo) | Try the tester | Commands | How it works | Install | FAQ | GitHub (link) | button: Copy install command

## Sections (in order)
1. **Hero.** Headline: "Check MCP servers before your agent trusts them." Sub: "MCPcop is an open-source skill for AI coding agents. It scans MCP servers for hidden instructions, picks only the tools a task needs, and shows how much context your tools use." Buttons: Copy install command, Star on GitHub. Small line under: "Free and open source (MIT). Works with Claude Code, Cursor, Antigravity and other agents that support skills. Runs on your machine." (Only list agents that were actually tested.)
2. **The problem.** Three short points: every MCP server adds tool text to your agent's context; that text can hide instructions the model obeys and you never see; servers often get wide access with no review.
3. **Try it now (MCP tester).** The live demo, in the page, like VoxScribe's in-page demo. Full spec in TESTER_SPEC.md. Three example buttons: Poisoned server, Clean server, Risky config.
4. **Real recording.** The demo video (VIDEO_PLAN.md) plus caption: "Real recording of MCPcop running in an agent." Chapter links. If the video is missing, show "Demo coming soon".
5. **Three commands.** `/mcp-audit`, `/use-best <task>`, `/context-budget`. Each: one-sentence purpose, a short terminal example typing once on scroll using the real output format from examples/ (no invented numbers).
6. **What it checks.** Tool poisoning, hidden text, secret and file access, risky permissions, config problems. One plain sentence each, taken from the rules in skills/mcp-audit/rules/risk-rules.json. Include: "MCPcop is one layer. Treat MCP tool descriptions and outputs as untrusted, and keep human approval on sensitive actions."
7. **How it works.** Real sequence, numbering justified: 1 Give it a config or tools list. 2 It runs static checks locally. 3 You get findings and a risk level. 4 You decide. Nothing is run or sent anywhere.
8. **Limits.** Honest box: static checks only; "no issues found" is not "safe"; cannot see runtime output attacks or later changes; a skill cannot force an agent to obey, use permission settings too.
9. **Install.** Tabs per agent (only verified ones; others say "copy the three skill folders into your agent's skills folder"). Code box with copy button. Steps: clone, run installer, restart agent, run /mcp-audit. Source: README.md.
10. **Compare.** Table: MCPcop vs "Install MCPs without review" vs "Review by hand". Rows: time per server, catches hidden text, repeatable, runs locally. Fill honestly. No competitor names unless verified.
11. **FAQ.** Is it free? Does it send my data anywhere? Which agents? Does "no issues found" mean safe? What does the URL tester do with my URL? Can it test stdio (npx) servers? How do I add a rule?
12. **Footer.** GitHub, Releases, Issues, Security policy, License, Privacy note (tester stores nothing). Repeat install button.

No reviews section, pricing, blog, accounts or analytics (unless the owner adds privacy-friendly analytics later).
