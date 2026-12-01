# Graph Report - mcpcop  (2026-12-02)

## Corpus Check
- 62 files · ~16,848 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .tgz 1)

## Summary
- 281 nodes · 453 edges · 27 communities (17 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ca825fa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- audit_mcp.py
- scan.ts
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
- inspect.ts
- scripts
- parity.test.ts

## God Nodes (most connected - your core abstractions)
1. `scan()` - 16 edges
2. `compilerOptions` - 15 edges
3. `MCP tester spec` - 9 edges
4. `readBody()` - 9 edges
5. `scripts` - 9 edges
6. `Page()` - 8 edges
7. `inspectRepo()` - 8 edges
8. `Results()` - 7 edges
9. `Tester()` - 7 edges
10. `readSkill()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Analysis (all modes)` --references--> `analyzeTools()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `Analysis (all modes)` --references--> `analyzeConfig()`  [INFERRED]
  site/TESTER_SPEC.md → site/lib/analyze.ts
- `POST()` --calls--> `inspectRepo()`  [EXTRACTED]
  site/app/api/repo/route.ts → site/lib/github.ts
- `TesterPage()` --calls--> `Tester()`  [EXTRACTED]
  site/app/tester/page.tsx → site/components/Tester.tsx
- `inspectRepo()` --calls--> `readBody()`  [EXTRACTED]
  site/lib/github.ts → site/lib/inspect.ts

## Import Cycles
- None detected.

## Communities (27 total, 10 thin omitted)

### Community 0 - "audit_mcp.py"
Cohesion: 0.22
Nodes (8): cost(), main(), collect_config_texts(), collect_tool_texts(), main(), scan(), score(), walk_strings()

### Community 1 - "scan.ts"
Cohesion: 0.10
Nodes (29): dynamic, metadata, TesterPage(), action(), RepoResult(), Results(), Skill(), title() (+21 more)

### Community 2 - "MCPcop design system"
Cohesion: 0.50
Nodes (3): Layout and interaction, Materials and type, MCPcop design system

### Community 3 - "MCP tester spec"
Cohesion: 0.11
Nodes (16): Development, Install in one line, MCPcop, Run the website and tester, The three commands, Verify without connecting to a server, What the tester explains, Security policy (+8 more)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (34): ipaddr.js, lighthouse, next, @playwright/test, react-dom, tailwindcss, @tailwindcss/postcss, tsx (+26 more)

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
Cohesion: 0.28
Nodes (12): inspectRepo(), parseObject(), repoError, frontmatter(), lines(), paragraph(), parseRepoUrl(), readSkill() (+4 more)

### Community 20 - "Sections.tsx"
Cohesion: 0.11
Nodes (25): react, Layout(), metadata, dynamic, Page(), CaseFile(), files, Copy() (+17 more)

### Community 21 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 23 - "inspect.ts"
Cohesion: 0.16
Nodes (20): undici, POST(), runtime, POST(), runtime, admitted(), buckets, inspect() (+12 more)

### Community 24 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, prebuild, predev, pretest, start, test (+1 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Sections.tsx` to `scan.ts`, `package.json`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `scan.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `Analysis (all modes)` connect `scan.ts` to `MCP tester spec`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `MCP tester spec` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `MCP tester spec` connect `MCP tester spec` to `scan.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06747638326585695 - nodes in this community are weakly interconnected._
- **Should `Sections.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._