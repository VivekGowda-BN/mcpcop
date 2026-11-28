You are finishing the MCPcop project. This folder is your brief. MCPcop is an open-source skill for AI coding agents (three commands: /mcp-audit, /use-best, /context-budget) plus a website that explains the GitHub repo and includes an in-browser MCP tester.

Rules first:
1. Read AGENTS.md and follow it for the whole task. It is mandatory.
2. Run /graphify . and read the graph instead of re-reading everything. If Graphify or Ponytail is not installed, stop and tell me how to install it before writing code.
3. Use Ponytail on every change: smallest correct solution, no extra dependencies, no unrelated refactors.

Then work in phases. Finish and verify each phase before the next. After each phase update the Graphify graph and add a line to CHANGELOG.md.

PHASE 1: verify the skill (already written)
- Run the three examples in README.md and confirm the output matches examples/expected.json.
- Check that each SKILL.md has valid frontmatter (name, description) and that install.sh works with --target /tmp/skilltest.
- Fix only real bugs. Report what you checked.

PHASE 2: the website (read site/PRD.md, site/DESIGN.md, site/TECH_SPEC.md, site/VIDEO_PLAN.md)
- Create the Next.js project inside site/ exactly as TECH_SPEC.md says.
- Open https://voxscribe.dev/ in a browser as a reference for how a good GitHub-project site is structured and how it explains a repo (hero, live demo in the page, real recording, feature list, how it works, install steps, comparison, FAQ). Do not copy its code, text, images or layout.
- Use any installed design skills (Impeccable, UI/UX Pro Max, Taste). Do not copy Apple assets or fonts. Use the fonts in DESIGN.md.
- Before coding, write a short design plan, check it against DESIGN.md, show it to me, then build.
- Emerald full-screen background, white text, one scroll-driven 3D scene as in TECH_SPEC.md.

PHASE 3: the MCP tester (read site/TESTER_SPEC.md)
- Build both modes: paste JSON (runs fully in the browser) and server URL (hardened server route).
- The scanner must read skills/mcp-audit/rules/risk-rules.json (synced into site/ by the prebuild script) and match the Python script on every file in examples/ (parity test against examples/expected.json).
- Follow every security requirement in TESTER_SPEC.md. They are not optional.

PHASE 4: test and finish
- Playwright at 1440px and 390px: every section renders, no console errors, 3D works, reduced-motion and no-WebGL fallbacks work, keyboard focus visible, tester works with the three example buttons.
- Security tests from TESTER_SPEC.md (blocked private addresses, size limit, timeout, no HTML injection from a malicious tool description).
- npm run build passes. Lighthouse performance 90+ on desktop.

Never invent testimonials, reviews, numbers or security guarantees. Where a real value is missing (GitHub URL, install line, video), leave a TODO in site/lib/content.ts and list it at the end.

Finish with: how to run it, what is done in each phase, test results, and the TODO list.
