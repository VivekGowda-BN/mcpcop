# Graph Report - mcpcop  (2026-12-13)

## Corpus Check
- 72 files · ~31,970 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .woff2 4, (none) 2, .pptx 1)

## Summary
- 366 nodes · 765 edges · 29 communities (15 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e7e628e3`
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
- README.md
- MCPcop: start here
- install.sh script
- VIDEO_PLAN.md
- Sections.tsx
- compilerOptions
- Results deck
- scan.ts
- repo.ts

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
- `Hero()` --calls--> `CaseFile()`  [EXTRACTED]
  site/components/Sections.tsx → site/components/CaseFile.tsx
- `POST()` --calls--> `inspectRepo()`  [EXTRACTED]
  site/app/api/repo/route.ts → site/lib/github.ts

## Import Cycles
- None detected.

## Communities (29 total, 14 thin omitted)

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
Cohesion: 0.12
Nodes (15): Analysis, analyzeConfig(), analyzeTools(), Capability, catalog, noCapability, Analysis (all modes), GitHub repository (default) (+7 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (38): ipaddr.js, lighthouse, next, @playwright/test, tailwindcss, @tailwindcss/postcss, tsx, @types/node (+30 more)

### Community 5 - "MCPcop: agent instructions"
Cohesion: 0.33
Nodes (5): Mandatory workflow, MCPcop: agent instructions, Non-negotiable rules, Skills to use when relevant, What this repo is

### Community 6 - "MCPcop website: technical spec"
Cohesion: 0.33
Nodes (5): Done means, Historical 3D scene (`Scene.tsx`; not in the current build), Historical stack (superseded; retained for context), Layout, MCPcop website: technical spec

### Community 7 - "MCPcop website: content and sections"
Cohesion: 0.50
Nodes (3): MCPcop website: content and sections, Nav, Sections (in order)

### Community 8 - "README.md"
Cohesion: 0.10
Nodes (14): Changelog, Develop and contribute, Install, MCPcop, Project structure, The three skills, Try a real example, What the web tester reads (+6 more)

### Community 11 - "MCPcop: start here"
Cohesion: 0.50
Nodes (3): Map, MCPcop: start here, What you do

### Community 20 - "Sections.tsx"
Cohesion: 0.13
Nodes (21): Layout(), metadata, dynamic, Page(), agents, Copy(), Navbar(), ReviewMap() (+13 more)

### Community 21 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 22 - "Results deck"
Cohesion: 0.40
Nodes (4): Assets, Content rules, Rebuild, Results deck

### Community 26 - "scan.ts"
Cohesion: 0.08
Nodes (31): react-dom, undici, POST(), runtime, POST(), runtime, admitted(), buckets (+23 more)

### Community 30 - "repo.ts"
Cohesion: 0.08
Nodes (38): react, dynamic, metadata, TesterPage(), CaseFile(), levelEntries(), levels, action() (+30 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `repo.ts` to `scan.ts`, `Sections.tsx`, `package.json`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `audit_mcp.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10042283298097252 - nodes in this community are weakly interconnected._
- **Why does `MCP tester spec` connect `MCP tester spec` to `README.md`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `MCP tester spec` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `readSkill()` connect `repo.ts` to `scan.ts`, `MCP tester spec`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06219512195121951 - nodes in this community are weakly interconnected._
- **Should `README.md` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._