export type Capability = { label: string; detail: string; tools: string[] };
export type Analysis = { what: string; how: string[]; capabilities: Capability[]; declarations?: string[] };

const catalog: { label: string; detail: string; test: RegExp }[] = [
  {
    label: "work with files and folders",
    detail:
      "Reads, writes, moves or deletes files that the server can reach. Check which folders are in scope.",
    test:
      /\b(file|files|folder|folders|directory|directories|path|paths|filesystem|glob|grep|read_file|write_file|edit_file|list_dir|list_directory|mkdir|rename|delete|move|copy)\b/i,
  },
  {
    label: "run commands or code",
    detail:
      "Runs shell commands or code with the permissions of the agent’s environment. This needs approval on every call.",
    test:
      /\b(shell|bash|zsh|powershell|command|commands|exec|execute|run|runs|terminal|spawn|script|python|node|eval|process)\b/i,
  },
  {
    label: "reach the network",
    detail:
      "Sends or fetches data over the network. The destination decides whether data leaves your machine.",
    test:
      /\b(http|https|fetch|request|requests|url|urls|browser|scrape|crawl|web|website|download|upload|endpoint)\b/i,
  },
  {
    label: "use Git and code hosting",
    detail:
      "Reads or changes Git repositories, commits, branches, issues or pull requests.",
    test:
      /\b(git|github|gitlab|bitbucket|commit|commits|branch|branches|merge|pull_request|pull request|issue|issues|repository|repositories|repo)\b/i,
  },
  {
    label: "query databases",
    detail:
      "Queries or changes records in a database. Check whether writes and deletes are allowed.",
    test:
      /\b(sql|database|databases|postgres|postgresql|mysql|sqlite|mongo|mongodb|redis|query|queries|table|tables|record|records)\b/i,
  },
  {
    label: "touch cloud infrastructure",
    detail:
      "Reads or changes cloud resources. A wrong call can affect live infrastructure and billing.",
    test:
      /\b(aws|s3|gcp|azure|kubernetes|k8s|docker|terraform|deploy|deployment|bucket|cloud|lambda|ec2)\b/i,
  },
  {
    label: "send messages or email",
    detail:
      "Sends messages, email or notifications to other people. Check who can receive them.",
    test:
      /\b(slack|discord|telegram|whatsapp|email|e-mail|mail|smtp|message|messages|sms|chat|notify|notification)\b/i,
  },
  {
    label: "move money",
    detail:
      "Touches payments, invoices or orders. Treat these tools as high impact and approve each call.",
    test:
      /\b(payment|payments|stripe|paypal|invoice|invoices|checkout|refund|refunds|charge|price|pricing|shopify|order|orders)\b/i,
  },
  {
    label: "handle credentials",
    detail:
      "Reads or uses tokens, keys, passwords or permissions. Secrets can leak through arguments and logs.",
    test:
      /\b(auth|oauth|token|tokens|secret|secrets|credential|credentials|vault|keychain|password|passwords|permission|permissions|role|roles|login|sign.?in)\b/i,
  },
  {
    label: "call models or search embeddings",
    detail:
      "Sends text to a model or vector index. Content can leave the machine and the answer is not verified.",
    test:
      /\b(llm|llms|model|models|openai|anthropic|embedding|embeddings|vector|vectors|inference|completion|completions)\b/i,
  },
  {
    label: "read or edit documents",
    detail:
      "Reads or edits documents, notes, sheets or calendars, often in a connected account.",
    test:
      /\b(document|documents|doc|docs|notion|drive|sheet|sheets|spreadsheet|calendar|confluence|wiki|note|notes)\b/i,
  },
];

export const noCapability =
  "No capability pattern matched these names and descriptions. Read each description to judge what the tools can do.";

function list(items: string[]) {
  if (items.length < 2) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function analyzeTools(tools: unknown[]): Analysis {
  const entries = tools
    .filter(
      (tool): tool is Record<string, unknown> =>
        !!tool &&
        typeof tool === "object" &&
        typeof (tool as Record<string, unknown>).name === "string",
    )
    .map((tool) => ({
      name: String(tool.name).slice(0, 120),
      description: typeof tool.description === "string" ? tool.description.slice(0,300) : "No purpose declared.",
      inputs: Object.keys((tool.inputSchema as {properties?: object})?.properties ?? {}).slice(0,8),
      text: [tool.name, tool.title, tool.description]
        .filter((value) => typeof value === "string")
        .join(" ")
        .replace(/[_-]+/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .slice(0, 4000),
    }));
  const capabilities: Capability[] = [];
  for (const category of catalog) {
    const matched = entries
      .filter((entry) => category.test.test(entry.text))
      .map((entry) => entry.name);
    if (matched.length)
      capabilities.push({
        label: category.label,
        detail: category.detail,
        tools: [...new Set(matched)].slice(0, 8),
      });
  }
  const total = entries.length;
  const noun = `tool${total === 1 ? "" : "s"}`;
  return {
    what: capabilities.length
      ? `This server exposes ${total} ${noun}. Their names and descriptions suggest it can ${list(capabilities.map((c) => c.label))}.`
      : `This server exposes ${total} ${noun}. ${noCapability}`,
    how: [
      "MCPcop read the tool names, descriptions, titles and input schema as text.",
      "No tool was called, no process was started and the input was not uploaded.",
      "Matched the shared risk rules and grouped the tools by capability.",
    ],
    capabilities,
    declarations: entries.map(e => `${e.name}: ${e.description} Inputs: ${e.inputs.join(", ") || "none declared"}.`),
  };
}

export function analyzeConfig(servers: Record<string, unknown>): Analysis {
  const names = Object.keys(servers);
  const facts: string[] = [];
  for (const name of names.slice(0, 20)) {
    const server = servers[name];
    const label = `server '${name.slice(0, 80)}'`;
    if (!server || typeof server !== "object") {
      facts.push(`${label} is not a valid server entry.`);
      continue;
    }
    const entry = server as Record<string, unknown>;
    if (typeof entry.command === "string" && entry.command.trim()) {
      const binary = entry.command.trim().split(/\s+/)[0].slice(0, 40);
      facts.push(`${label} starts a local process with ${binary}.`);
    } else if (typeof entry.url === "string" && entry.url.trim()) {
      let where = "a remote address";
      try {
        const target = new URL(entry.url);
        where = `${target.hostname} over ${target.protocol === "https:" ? "HTTPS" : "HTTP"}`;
      } catch {}
      facts.push(`${label} connects to ${where}.`);
    } else {
      facts.push(`${label} has no command or URL; check how it is started.`);
    }
  }
  const total = names.length;
  return {
    what: `This config defines ${total} MCP server${total === 1 ? "" : "s"}${
      total ? `: ${names.slice(0, 8).join(", ")}${total > 8 ? "…" : ""}` : ""
    }. It tells the agent how to start or reach each one.`,
    how: [
      ...facts,
      "MCPcop read the launch command, arguments, URL, environment variables and headers as text.",
      "No process was launched and no server was contacted.",
    ],
    capabilities: [],
  };
}
