# Graph Report - mcpcop  (2026-12-01)

## Corpus Check
- 55 files · ~12,516 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .tgz 1)

## Summary
- 244 nodes · 373 edges · 26 communities (16 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6ce2e43c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- audit_mcp.py
- Tester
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
- VIDEO_PLAN.md
- Sections.tsx
- compilerOptions
- inspect.ts
- scripts
- parity.test.ts

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 15 edges
2. `scan()` - 13 edges
3. `Page()` - 11 edges
4. `scripts` - 9 edges
5. `Tester()` - 7 edges
6. `main()` - 7 edges
7. `inspect()` - 7 edges
8. `react` - 7 edges
9. `MCP tester spec` - 7 edges
10. `copy` - 5 edges

## Surprising Connections (you probably didn't know these)
- `TesterPage()` --calls--> `Tester()`  [EXTRACTED]
  site/app/tester/page.tsx → site/components/Tester.tsx
- `Tester()` --calls--> `Results()`  [EXTRACTED]
  site/components/Tester.tsx → site/components/Results.tsx
- `Tester()` --calls--> `scan()`  [EXTRACTED]
  site/components/Tester.tsx → site/lib/scan.ts
- `submit()` --calls--> `scan()`  [EXTRACTED]
  site/components/Tester.tsx → site/lib/scan.ts
- `Layout()` --calls--> `Footer()`  [EXTRACTED]
  site/app/layout.tsx → site/components/Sections.tsx

## Import Cycles
- None detected.

## Communities (26 total, 10 thin omitted)

### Community 0 - "audit_mcp.py"
Cohesion: 0.22
Nodes (8): cost(), main(), collect_config_texts(), collect_tool_texts(), main(), scan(), score(), walk_strings()

### Community 1 - "Tester"
Cohesion: 0.38
Nodes (6): dynamic, metadata, TesterPage(), Tester(), reset(), submit()

### Community 2 - "MCPcop design system"
Cohesion: 0.50
Nodes (3): Layout and interaction, Materials and type, MCPcop design system

### Community 3 - "MCP tester spec"
Cohesion: 0.12
Nodes (14): Development, Install the skills, MCPcop, Run the website and tester, The three commands, Verify without connecting to a server, Security policy, Honest framing (show in the UI) (+6 more)

### Community 4 - "package.json"
Cohesion: 0.08
Nodes (32): ipaddr.js, lighthouse, next, @playwright/test, react-dom, tailwindcss, @tailwindcss/postcss, tsx (+24 more)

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

### Community 20 - "Sections.tsx"
Cohesion: 0.10
Nodes (30): react, Layout(), metadata, dynamic, Page(), CaseFile(), files, Copy() (+22 more)

### Community 21 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 23 - "inspect.ts"
Cohesion: 0.13
Nodes (26): undici, POST(), runtime, Results(), admitted(), buckets, inspect(), rpc() (+18 more)

### Community 24 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, prebuild, predev, pretest, start, test (+1 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Sections.tsx` to `package.json`, `inspect.ts`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `MCP tester spec` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `undici` connect `inspect.ts` to `package.json`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0773109243697479 - nodes in this community are weakly interconnected._
- **Why does `scan()` connect `inspect.ts` to `Tester`, `parity.test.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Sections.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10220673635307782 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._