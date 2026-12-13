// Summaries from POST /api/repo on 2026-12-12. Each URL pins the inspected tree.
type Severity = "critical" | "high" | "medium" | "low";

export type Snapshot = {
  id: string;
  name: string;
  repo: string;
  ref: string;
  scanned: string;
  files: number;
  candidates: number;
  cap: number;
  matches: number;
  levels: Partial<Record<Severity, number>>;
  rules: string[];
};

export const snapshots: Snapshot[] = [
  {
    id: "github-mcp-server",
    name: "GitHub MCP Server",
    repo: "github/github-mcp-server",
    ref: "4a307cb0dcac677c66d1df04b346a3745bcceefb",
    scanned: "12 Dec 2026",
    files: 8,
    candidates: 25,
    cap: 8,
    matches: 0,
    levels: {},
    rules: [],
  },
  {
    id: "ui-ux-pro-max",
    name: "UI UX Pro Max",
    repo: "nextlevelbuilder/ui-ux-pro-max-skill",
    ref: "24355cfcc5296872bd9ebda9fe523f8b92230075",
    scanned: "12 Dec 2026",
    files: 8,
    candidates: 21,
    cap: 8,
    matches: 2,
    levels: { medium: 2 },
    rules: ["CFG-001", "PRM-001"],
  },
  {
    id: "mcp-servers",
    name: "MCP reference servers",
    repo: "modelcontextprotocol/servers",
    ref: "172e0d52ae4add9ce7bbade3bfa842fce34157ce",
    scanned: "12 Dec 2026",
    files: 8,
    candidates: 25,
    cap: 8,
    matches: 12,
    levels: { high: 4, medium: 8 },
    rules: ["CFG-001", "EX-001", "PRM-001", "SHD-001"],
  },
];
