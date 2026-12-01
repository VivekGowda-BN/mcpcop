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
  ["commands", "Commands"],
  ["how", "How it works"],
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
export const steps = [
  "Give the skill a config or tools list.",
  "It runs static checks locally.",
  "Read the findings and risk level.",
  "Decide what to enable.",
];
export const faq = [
  ["Is MCPcop free?", "Yes. The skill is open source under the MIT license."],
  [
    "Does it send my data anywhere?",
    "The skill works locally. Pasted JSON stays in your browser. URL inspection contacts the server you specify.",
  ],
  [
    "Which agents can use it?",
    "Use an agent that supports SKILL.md. Copy the three skill folders to the directory your agent documents.",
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
  problem: [
    "Before you connect",
    "Tools bring their own instructions.",
    "Every MCP server adds text to your agent’s context. A description can hide a request you never see. Broad permissions can turn that request into a real action.",
  ],
  recording: [
    "Session recording",
    "See the skill in an agent.",
    "Demo coming soon",
    "Real recording of MCPcop running in an agent.",
  ],
  commands: ["The operator’s field guide", "From a tool list to a decision."],
  checks: [
    "What it checks.",
    "MCPcop is one layer. Treat MCP tool descriptions and outputs as untrusted, and keep human approval on sensitive actions.",
  ],
  how: [
    "On your machine",
    "How it works.",
    "The skill does not run server tools or upload the input.",
  ],
  limits: [
    "Where the checks stop.",
    "Static checks cannot see attacks in runtime outputs or definitions changed after review. A skill cannot enforce agent behavior. Keep permissions narrow and require approval for sensitive actions.",
  ],
  install: [
    "Project installation",
    "Put the checks in your agent.",
    "Run this line in your project using Bash (Git Bash on Windows). It downloads the skill bundle and extracts all three skills into .agents/skills. Existing files are not overwritten.",
    "Open a new session in an agent that reads .agents/skills, then ask /mcp-audit to review a tools list. For another skills directory, extract the three folders there instead.",
  ],
  compare: "Choose a review method.",
  columns: ["Check", "MCPcop", "Install without review", "Review by hand"],
  faq: "Questions, answered.",
  privacy: "MIT license · The tester stores no scan inputs.",
  button: "Copy install command",
  copied: "Copied",
  copyFailed: "Select the command below",
  mode: ["Paste JSON", "Server URL"],
  tester: ["01 / Inspection desk", "Run your own audit."],
  remote:
    "Requests public definitions only. No login or stdio support. For either, paste a tools list or use the skill locally.",
  paste: "Runs in your browser. Nothing is uploaded.",
  static:
    "Static pattern checks. “No issues found” does not mean safe. MCPcop never calls your server’s tools.",
  action: "Review this field before enabling the server.",
};
export const examples = [
  ["Poisoned server", "poisoned-tools"],
  ["Clean server", "clean-tools"],
  ["Risky config", "risky-mcp"],
];
