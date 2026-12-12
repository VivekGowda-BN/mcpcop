export const project = {
  intro:
    "MCPcop reads a public repository, an MCP endpoint, or a skill file and shows what it declares before you connect it. It never runs code or calls a tool.",
};

export const navigation = [
  ["install", "Install"],
  ["commands", "Commands"],
  ["how", "How it reviews"],
  ["faq", "FAQ"],
];

export const commands = [
  [
    "/bestskillmcp",
    "Pick the smallest useful set of installed skills for a task, then apply them in the same conversation.",
    "Try: /bestskillmcp review the keyboard navigation in this project",
  ],
  [
    "/scanskillmcp",
    "Read a public repository, MCP endpoint, or local definition before enabling it. Findings name the component, field, or line that matched.",
    "Try: /scanskillmcp examples/risky-mcp.json",
  ],
  [
    "/contextskillmcp",
    "Estimate the task's input tokens and known fees. Local skills and files show as free; unknown remote prices stay unknown.",
    "Try: /contextskillmcp estimate the task we just planned",
  ],
];

export const checks = [
  [
    "Prompt injection",
    "Text that tells the model to ignore instructions, hide actions, or treat content as a system message.",
  ],
  [
    "Hidden content",
    "Invisible characters, encoded blobs, and HTML comments that survive into the model's context.",
  ],
  [
    "Files and secrets",
    "References to keys, credentials, environment files, and config paths the integration could read.",
  ],
  [
    "Launch and transport",
    "Unpinned packages, hardcoded secrets, plain HTTP endpoints, and broad server commands.",
  ],
  [
    "Permissions",
    "Descriptions of destructive actions, arbitrary commands, and access beyond the stated job.",
  ],
];

export const steps = [
  "Point MCPcop at a public repository, an endpoint, or a Markdown file.",
  "Read the summary and the rules that matched.",
  "Open the component, field, or line named in each finding.",
  "Decide what to enable, then keep approval on sensitive actions.",
];

export const faq = [
  [
    "Is MCPcop free?",
    "Yes. The skills are MIT licensed and run locally. The web tester has no account or paywall.",
  ],
  [
    "What can I inspect?",
    "A public GitHub repository, a public HTTPS MCP endpoint, or a local Markdown skill file. The tester reads declarations only; it does not install packages or call tools.",
  ],
  [
    "Where does my data go?",
    "Skill files stay in your browser. Repository checks read public files from GitHub on the server. Endpoint checks send an initialize and tools/list request to the URL you enter. Scan inputs are not stored by the app.",
  ],
  [
    "Which agents can use the skills?",
    "The install command targets OpenCode, Cursor, Claude Code, Antigravity, and Grok Build. The files follow the SKILL.md format, so other clients that support it can use them too.",
  ],
  [
    "Can it review private repositories?",
    "No. The website only reads public files. Use the local mcp-audit skill on a checkout or an exported tools list.",
  ],
  [
    "Does a clean result mean safe?",
    "No. It means none of the checked rules matched. Runtime output, later changes, and behavior after a tool call are outside a static review.",
  ],
  [
    "Do I need Python?",
    "Only for the local scan and budget helpers. The website tester runs without Python.",
  ],
];

export const copy = {
  privacy: "MIT licensed. Scan inputs are not stored.",
};
