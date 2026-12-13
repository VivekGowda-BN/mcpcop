# Graph Report - mcpcop  (2026-12-13)

## Corpus Check
- 71 files · ~32,107 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 4, (none) 2, .pptx 1)

## Summary
- 367 nodes · 763 edges · 31 communities (15 shown, 16 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fb8d7071`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- audit_mcp.py
- build_deck.py
- MCPcop design system
- MCP tester spec
- package.json
- MCPcop: agent instructions
- MCPcop website: technical spec
- MCPcop website: content and sections
- /context-budget
- mcp-audit/SKILL.md
- use-best/SKILL.md
- MCPcop: start here
- CHANGELOG.md
- install.sh script
- VIDEO_PLAN.md
- Sections.tsx
- compilerOptions
- Results deck
- scan.ts
- Results.tsx

## God Nodes (most connected - your core abstractions)
1. `para()` - 26 edges
2. `textbox()` - 25 edges
3. `footer()` - 23 edges
4. `rect()` - 22 edges
5. `background()` - 21 edges
6. `add_notes()` - 21 edges
7. `label()` - 20 edges
8. `title()` - 20 edges
9. `compilerOptions` - 15 edges
10. `run()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Skill file (fully in the browser)` --references--> `readSkill()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/repo.ts
- `Analysis (all modes)` --references--> `analyzeConfig()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `Analysis (all modes)` --references--> `analyzeTools()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `TesterPage()` --calls--> `Tester()`  [EXTRACTED]
  site/app/tester/page.tsx → site/components/Tester.tsx
- `Tester()` --calls--> `readSkill()`  [EXTRACTED]
  site/components/Tester.tsx → site/lib/repo.ts

## Import Cycles
- None detected.

## Communities (31 total, 16 thin omitted)

### Community 0 - "audit_mcp.py"
Cohesion: 0.10
Nodes (19): main(), opencode_usage(), tool_list(), cell(), go_meters(), number(), task_report(), collect_config_texts() (+11 more)

### Community 1 - "build_deck.py"
Cohesion: 0.22
Nodes (36): add_notes(), background(), chip(), footer(), label(), make_table(), fill_cell(), no_table_style() (+28 more)

### Community 2 - "MCPcop design system"
Cohesion: 0.50
Nodes (3): Layout and interaction, Materials and type, MCPcop design system

### Community 3 - "MCP tester spec"
Cohesion: 0.09
Nodes (19): Development, Hands-on test, Install in one line, MCPcop, Run the website and tester, 📸 Screenshots, 🧰 Tech stack, The three commands (+11 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (40): ipaddr.js, lighthouse, next, @playwright/test, react-dom, tailwindcss, @tailwindcss/postcss, tsx (+32 more)

### Community 5 - "MCPcop: agent instructions"
Cohesion: 0.33
Nodes (5): Mandatory workflow, MCPcop: agent instructions, Non-negotiable rules, Skills to use when relevant, What this repo is

### Community 6 - "MCPcop website: technical spec"
Cohesion: 0.33
Nodes (5): Done means, Historical 3D scene (`Scene.tsx`; not in the current build), Historical stack (superseded; retained for context), Layout, MCPcop website: technical spec

### Community 7 - "MCPcop website: content and sections"
Cohesion: 0.50
Nodes (3): MCPcop website: content and sections, Nav, Sections (in order)

### Community 8 - "/context-budget"
Cohesion: 0.50
Nodes (3): /contextskillmcp [task], Rules for you (the agent), Steps

### Community 11 - "MCPcop: start here"
Cohesion: 0.50
Nodes (3): Map, MCPcop: start here, What you do

### Community 20 - "Sections.tsx"
Cohesion: 0.09
Nodes (29): react, Layout(), metadata, dynamic, Page(), CaseFile(), levelEntries(), levels (+21 more)

### Community 21 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 22 - "Results deck"
Cohesion: 0.40
Nodes (4): Assets, Content rules, Rebuild, Results deck

### Community 26 - "scan.ts"
Cohesion: 0.06
Nodes (49): undici, POST(), runtime, POST(), runtime, Analysis, analyzeConfig(), analyzeTools() (+41 more)

### Community 30 - "Results.tsx"
Cohesion: 0.17
Nodes (17): dynamic, metadata, TesterPage(), action(), RepoResult(), Results(), Severity, Skill() (+9 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Sections.tsx` to `scan.ts`, `package.json`, `Results.tsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `audit_mcp.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10042283298097252 - nodes in this community are weakly interconnected._
- **Why does `MCP tester spec` connect `MCP tester spec` to `scan.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `MCP tester spec` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `readSkill()` connect `scan.ts` to `MCP tester spec`, `Results.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.059800664451827246 - nodes in this community are weakly interconnected._
- **Should `Sections.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09102564102564102 - nodes in this community are weakly interconnected._