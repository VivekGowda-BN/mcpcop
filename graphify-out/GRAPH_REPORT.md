# Graph Report - mcpcop  (2026-12-12)

## Corpus Check
- 67 files · ~20,788 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .woff2 4, (none) 2, .css 1)

## Summary
- 312 nodes · 517 edges · 31 communities (15 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bdc8f2bc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- audit_mcp.py
- inspect.ts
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
- Tester.tsx
- scan.ts
- scripts

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 15 edges
2. `readSkill()` - 13 edges
3. `scan()` - 13 edges
4. `MCPcop` - 9 edges
5. `readBody()` - 9 edges
6. `MCP tester spec` - 9 edges
7. `scripts` - 9 edges
8. `Results()` - 8 edges
9. `Tester()` - 8 edges
10. `inspectRepo()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Skill file (fully in the browser)` --references--> `readSkill()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/repo.ts
- `Analysis (all modes)` --references--> `analyzeConfig()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `Analysis (all modes)` --references--> `analyzeTools()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `TesterPage()` --calls--> `Tester()`  [EXTRACTED]
  site/app/tester/page.tsx → site/components/Tester.tsx
- `POST()` --calls--> `inspectRepo()`  [EXTRACTED]
  site/app/api/repo/route.ts → site/lib/github.ts

## Import Cycles
- None detected.

## Communities (31 total, 16 thin omitted)

### Community 0 - "audit_mcp.py"
Cohesion: 0.10
Nodes (19): main(), opencode_usage(), tool_list(), cell(), go_meters(), number(), task_report(), collect_config_texts() (+11 more)

### Community 1 - "inspect.ts"
Cohesion: 0.16
Nodes (20): undici, POST(), runtime, POST(), runtime, admitted(), buckets, inspect() (+12 more)

### Community 2 - "MCPcop design system"
Cohesion: 0.50
Nodes (3): Layout and interaction, Materials and type, MCPcop design system

### Community 3 - "MCP tester spec"
Cohesion: 0.09
Nodes (19): Development, Hands-on test, Install in one line, MCPcop, Run the website and tester, 📸 Screenshots, 🧰 Tech stack, The three commands (+11 more)

### Community 4 - "package.json"
Cohesion: 0.08
Nodes (33): ipaddr.js, lighthouse, next, @playwright/test, react, react-dom, tailwindcss, @tailwindcss/postcss (+25 more)

### Community 5 - "MCPcop: agent instructions"
Cohesion: 0.33
Nodes (5): Mandatory workflow, MCPcop: agent instructions, Non-negotiable rules, Skills to use when relevant, What this repo is

### Community 6 - "MCPcop website: technical spec"
Cohesion: 0.33
Nodes (5): 3D scene (`Scene.tsx`): one fixed canvas, one scroll value 0..1, Done means, Layout, MCPcop website: technical spec, Stack (keep it small)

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
Cohesion: 0.10
Nodes (26): Layout(), metadata, dynamic, Page(), CaseFile(), levelEntries(), levels, agents (+18 more)

### Community 21 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 22 - "Tester.tsx"
Cohesion: 0.12
Nodes (29): dynamic, metadata, TesterPage(), action(), RepoResult(), Results(), Severity, Skill() (+21 more)

### Community 26 - "scan.ts"
Cohesion: 0.11
Nodes (17): Analysis, analyzeConfig(), analyzeTools(), Capability, catalog, noCapability, artifactFindings(), Finding (+9 more)

### Community 30 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, prebuild, predev, pretest, start, test (+1 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `package.json` to `Sections.tsx`, `Tester.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `audit_mcp.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10042283298097252 - nodes in this community are weakly interconnected._
- **Why does `MCP tester spec` connect `MCP tester spec` to `scan.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `MCP tester spec` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `readSkill()` connect `Tester.tsx` to `scan.ts`, `MCP tester spec`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07507507507507508 - nodes in this community are weakly interconnected._
- **Should `Sections.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10420168067226891 - nodes in this community are weakly interconnected._