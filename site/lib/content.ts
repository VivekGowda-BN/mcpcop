export const project = {
  github: "https://github.com/VivekGowda-BN/mcpcop",
  bundle: "/mcpcop-skills.tgz",
  video: null as string | null, // TODO: supply real recording, poster, captions and verify chapter times.
  chapters: [
    "0:00 The risk",
    "0:10 Audit",
    "0:25 Decide",
    "0:33 Route",
    "0:45 Budget",
    "0:55 End card",
  ],
  title: "What did you just give your agent?",
  intro:
    "Inspect the instructions inside MCP tools, choose which ones your task needs, and see what they cost in context. Three open-source skills. One review before you connect.",
};
export const navigation = [
  ["how", "Before you connect"],
  ["commands", "Commands"],
  ["install", "Install"],
  ["faq", "FAQ"],
];
export const commands = [
  [
    "/mcp-audit",
    "Start at the boundary. Read the tool names, descriptions, schemas and config for hidden requests. Decide whether to enable the server.",
    "Risk score: 36/100  ->  Medium risk",
  ],
  [
    "/use-best <task>",
    "Now give the agent a task. Keep only the tools it needs, set aside unrelated servers and ask before using anything that can change state.",
    "Plan format: Use · Needs approval · Skipping · Blocked",
  ],
  [
    "/context-budget",
    "Even unused definitions take up space. Estimate their token cost, find the heaviest tools and choose what to remove.",
    "Estimated tool-definition context: ~113 tokens across 2 tools (estimate: chars/4)",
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
    "No. Copy the install command, paste it into your agent or terminal, then ask the agent to run /mcp-audit. The three skills land in .agents/skills and work immediately.",
  ],
  [
    "Does it send my data anywhere?",
    "The skills work locally. Pasted JSON stays in your browser. URL inspection contacts the server you specify. Repository review reads public files from GitHub.",
  ],
  [
    "Which agents can use it?",
    "Use an agent that supports SKILL.md. The install command puts the three skill folders in .agents/skills in the project where you run it.",
  ],
  [
    "Can it review a GitHub repository?",
    "Yes. Paste a public GitHub URL in the GitHub repo tab. MCPcop reads the repository tree and its SKILL.md files, then explains what each skill does and how it works. It does not clone, install or run the repository.",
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
    "Paste their tools list or use the skill locally. URL inspection cannot launch an npx process.",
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
    "Skill and paste mode",
    "Depends on server",
    "Possible offline",
  ],
];
export const copy = {
  open: "Open source · MIT license",
  local: "Three local skills for AI coding agents",
  explainer: {
    label: "01 / Before you connect",
    title: "Know what a server can do before you enable it.",
    intro:
      "Every MCP server or repository skill adds instructions to your agent’s context. A description can hide a request you never see. Broad permissions can turn that request into a real action. MCPcop reads the definitions you already have and explains, in plain language, what it can do and how it does it.",
    checksTitle: "What it checks",
    stepsTitle: "How it works",
    steps: [
      "Give the skill a tools list, config, server URL or GitHub repository.",
      "It runs static checks locally, or reads public definitions without calling a tool.",
      "Read what it can do, how it does it and which rules matched.",
      "Decide what to enable, with approval on anything sensitive.",
    ],
    note: "The skill does not run server tools or upload the input. MCPcop is one layer: treat tool descriptions and outputs as untrusted, and keep human approval on sensitive actions.",
  },
  recording: [
    "Session recording",
    "See the skill in an agent.",
    "Demo coming soon",
    "Real recording of MCPcop running in an agent.",
  ],
  commands: ["The operator’s field guide", "From a tool list to a decision."],
  limits: [
    "Where the checks stop.",
    "Static checks cannot see attacks in runtime outputs or definitions changed after review. A skill cannot enforce agent behavior. Keep permissions narrow and require approval for sensitive actions.",
  ],
  install: [
    "03 / Project installation",
    "Paste one line. Start in minutes.",
    "Paste this into your AI agent or any Bash terminal (Git Bash on Windows). It installs all three skills into .agents/skills with no configuration. Existing files are not overwritten.",
    "The skills work in the project where you installed them, in a new or existing agent session.",
  ],
  compare: "Choose a review method.",
  columns: ["Check", "MCPcop", "Install without review", "Review by hand"],
  faq: "Questions, answered.",
  privacy: "MIT license · The tester stores no scan inputs.",
  button: "Copy install command",
  copied: "Copied",
  copyFailed: "Select the command below",
  mode: ["Paste JSON", "Server URL", "GitHub repo"],
  tester: ["01 / Inspection desk", "Run your own audit."],
  remote:
    "Requests public definitions only. No login or stdio support. For either, paste a tools list or use the skill locally.",
  paste: "Runs in your browser. Nothing is uploaded.",
  repo: "Reads the public repository tree and its SKILL.md files on the server. Nothing is cloned, installed or run. Private repositories are not supported.",
  static:
    "Static pattern checks. “No issues found” does not mean safe. MCPcop never calls your server’s tools.",
};
export const examples = [
  ["Poisoned server", "poisoned-tools"],
  ["Clean server", "clean-tools"],
  ["Risky config", "risky-mcp"],
];
