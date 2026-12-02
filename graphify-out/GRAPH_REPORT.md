# Graph Report - mcpcop  (2026-12-02)

## Corpus Check
- 61 files · ~16,789 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .tgz 1)

## Summary
- 279 nodes · 451 edges · 26 communities (16 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `69a8e8b8`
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
- /mcp-audit
- /use-best <task>
- MCPcop: start here
- CHANGELOG.md
- install.sh script
- repo.ts
- VIDEO_PLAN.md
- Sections.tsx
- compilerOptions
- Tester
- parity.test.ts

## God Nodes (most connected - your core abstractions)
1. `scan()` - 16 edges
2. `compilerOptions` - 15 edges
3. `MCPcop` - 9 edges
4. `readBody()` - 9 edges
5. `MCP tester spec` - 9 edges
6. `scripts` - 9 edges
7. `inspectRepo()` - 8 edges
8. `Page()` - 8 edges
9. `main()` - 7 edges
10. `Results()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Analysis (all modes)` --references--> `analyzeConfig()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `Analysis (all modes)` --references--> `analyzeTools()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `TesterPage()` --calls--> `Tester()`  [EXTRACTED]
  site/app/tester/page.tsx → site/components/Tester.tsx
- `Tester()` --calls--> `Results()`  [EXTRACTED]
  site/components/Tester.tsx → site/components/Results.tsx
- `Tester()` --calls--> `scan()`  [EXTRACTED]
  site/components/Tester.tsx → site/lib/scan.ts

## Import Cycles
- None detected.

## Communities (26 total, 10 thin omitted)

### Community 0 - "audit_mcp.py"
Cohesion: 0.22
Nodes (8): cost(), main(), collect_config_texts(), collect_tool_texts(), main(), scan(), score(), walk_strings()

### Community 1 - "inspect.ts"
Cohesion: 0.09
Nodes (32): POST(), runtime, Mode, modes, Analysis, analyzeConfig(), analyzeTools(), Capability (+24 more)

### Community 2 - "MCPcop design system"
Cohesion: 0.50
Nodes (3): Layout and interaction, Materials and type, MCPcop design system

### Community 3 - "MCP tester spec"
Cohesion: 0.10
Nodes (18): Development, Install in one line, MCPcop, Run the website and tester, 📸 Screenshots, 🧰 Tech stack, The three commands, Verify without connecting to a server (+10 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (42): ipaddr.js, lighthouse, next, @playwright/test, react-dom, tailwindcss, @tailwindcss/postcss, tsx (+34 more)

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
Nodes (3): /context-budget, Rules for you (the agent), Steps

### Community 9 - "/mcp-audit"
Cohesion: 0.50
Nodes (3): /mcp-audit, Rules for you (the agent), Steps

### Community 10 - "/use-best <task>"
Cohesion: 0.50
Nodes (3): Rules for you (the agent), Steps, /use-best <task>

### Community 11 - "MCPcop: start here"
Cohesion: 0.50
Nodes (3): Map, MCPcop: start here, What you do

### Community 14 - "repo.ts"
Cohesion: 0.16
Nodes (21): POST(), runtime, action(), RepoResult(), Results(), Skill(), title(), inspectRepo() (+13 more)

### Community 20 - "Sections.tsx"
Cohesion: 0.11
Nodes (26): react, Layout(), metadata, dynamic, Page(), CaseFile(), files, Copy() (+18 more)

### Community 21 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 22 - "Tester"
Cohesion: 0.38
Nodes (6): dynamic, metadata, TesterPage(), Tester(), reset(), submit()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Sections.tsx` to `inspect.ts`, `package.json`, `repo.ts`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `inspect.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09292929292929293 - nodes in this community are weakly interconnected._
- **Why does `Analysis (all modes)` connect `inspect.ts` to `MCP tester spec`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `MCP tester spec` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `MCP tester spec` connect `MCP tester spec` to `inspect.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05757575757575758 - nodes in this community are weakly interconnected._
- **Should `Sections.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10668563300142248 - nodes in this community are weakly interconnected._