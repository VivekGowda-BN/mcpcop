export const project = {
  video: null as string | null, // TODO: supply real recording, poster, captions and verify chapter times.
  chapters: [
    "0:00 The risk",
    "0:10 Audit",
    "0:25 Decide",
    "0:33 Route",
    "0:45 Budget",
    "0:55 End card",
  ],
  intro:
    "Find out what a skill asks for, what an MCP server exposes, and which declarations deserve a closer look. Start with a public URL or a Markdown file.",
};
export const navigation = [
  ["install", "Install"],
  ["commands", "Commands"],
  ["how", "Before you connect"],
  ["faq", "FAQ"],
];
export const commands = [
  [
    "/bestskillmcp",
    "Describe the task once. Your agent picks the smallest useful set from the skills you already have and applies them in the same conversation.",
    "Try: /bestskillmcp review the keyboard navigation in this project",
  ],
  [
    "/scanskillmcp",
    "Give it a public repository, skill, plugin, MCP endpoint or local definition. Read its purpose, technical mechanism and risk findings before deciding what to enable.",
    "Try: /scanskillmcp examples/risky-mcp.json",
  ],
  [
    "/contextskillmcp",
    "See the selected skills alongside estimated task tokens, usage units and known fees. Account limits appear separately when your provider exposes them.",
    "Try: /contextskillmcp estimate the task we just planned",
  ],
];
export const checks = [
  [
    "Tool poisoning",
    "Flags tool text that asks the agent to hide actions or ignore instructions.",
  ],
  [
    "Hidden text",
    "Looks for invisible characters in names, descriptions and schemas.",
  ],
  [
    "Secrets and files",
    "Checks for references to private keys, credentials and sensitive paths.",
  ],
  [
    "Risky permissions",
    "Flags descriptions of broad access and destructive actions.",
  ],
  [
    "Configuration",
    "Checks launch commands, server URLs and configured credentials.",
  ],
];
export const faq = [
  ["Is MCPcop free?", "Yes. The skill is open source under the MIT license."],
  [
    "Do I need to configure anything?",
    "Run the install command in your project terminal. Then ask your coding agent to use mcp-audit to inspect a repository or skill.",
  ],
  [
    "Does it send my data anywhere?",
    "Skill files stay in your browser. Public URL inspection contacts the endpoint you specify, and repository review reads public files from GitHub.",
  ],
  [
    "Which agents can use it?",
    "The Skills CLI installs project skills for OpenCode, Cursor, Claude Code, Antigravity and Grok Build. Native command names depend on the client. The OpenCode bundle also includes the slash aliases shown here.",
  ],
  [
    "Can it review a GitHub repository?",
    "Yes. Paste a repository, directory or supported file URL into the tester. It checks skill instructions, plugin and package manifests, and README files without running them.",
  ],
  [
    "Does a clean result mean safe?",
    "No. It means no issues were found by these checks.",
  ],
  [
    "What happens to my URL?",
    "The inspector requests public tool definitions without authentication. The application does not store URLs or results.",
  ],
  [
    "Can it test stdio servers?",
    "Use mcp-audit locally on a saved tools list. The website only inspects public HTTPS endpoints; it cannot launch a process.",
  ],
  [
    "How do I add a rule?",
    "Edit skills/mcp-audit/rules/risk-rules.json and add an example that triggers the rule.",
  ],
];
export const comparison = [
  [
    "Time per server",
    "One scan, then review",
    "No review step",
    "Depends on tool count",
  ],
  ["Hidden text", "Checks known patterns", "Unchecked", "Depends on reviewer"],
  ["Repeatable", "Same rules and input", "No checks", "Depends on process"],
  [
    "Runs locally",
    "Skill and file mode",
    "Depends on server",
    "Possible offline",
  ],
];
export const copy = {
  open: "Open source · MIT license",
  local: "Three local skills for AI coding agents",
  explainer: {
    label: "03 / Before you connect",
    title: "Know what it can do before you enable it.",
    intro:
      "Every MCP server, skill or plugin adds instructions and capabilities to your agent. A description can hide a request you never see. Broad permissions can turn that request into a real action. MCPcop reads the definitions you already have and explains, in plain language, what it can do and how it does it.",
    checksTitle: "What it checks",
    stepsTitle: "How it works",
    steps: [
      "Pick the smallest useful skill set for the task with /bestskillmcp.",
      "Inspect anything new with /scanskillmcp before enabling it.",
      "Read what it can do, how it works and which rules matched.",
      "Estimate tokens and known fees with /contextskillmcp; approve sensitive actions.",
    ],
    note: "The skill does not run server tools or upload the input. MCPcop is one layer: treat tool descriptions and outputs as untrusted, and keep human approval on sensitive actions.",
  },
  recording: [
    "Session recording",
    "See the skill in an agent.",
    "Demo coming soon",
    "Real recording of MCPcop running in an agent.",
  ],
  commands: ["The operator’s field guide", "Three commands, one review."],
  limits: [
    "Where the checks stop.",
    "Static checks cannot see attacks in runtime outputs or definitions changed after review. A skill cannot enforce agent behavior. Keep permissions narrow and require approval for sensitive actions.",
  ],
  compare: "Choose a review method.",
  columns: ["Check", "MCPcop", "Install without review", "Review by hand"],
  faq: "Questions, answered.",
  privacy: "MIT license · The tester stores no scan inputs.",
};
