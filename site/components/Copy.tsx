"use client";

import { useState } from "react";

const agents = {
  "All five agents": "opencode cursor claude-code antigravity grok",
  OpenCode: "opencode",
  Cursor: "cursor",
  "Claude Code": "claude-code",
  Antigravity: "antigravity",
  "Grok Build": "grok",
};

export default function Copy() {
  const [agent, setAgent] = useState<keyof typeof agents>("All five agents");
  const [status, setStatus] = useState("");
  const folder = agent === "Claude Code" ? ".claude" : agent === "Grok Build" ? ".grok" : ".agents";
  const command = [
    `npx skills add https://mcpcop.vercel.app/mcpcop.git --agent ${agents[agent]} --copy -y`,
    `python ${folder}/skills/context-budget/scripts/configure.py --agent ${agents[agent]}`,
  ].join("\n");

  return (
    <div className="installer">
      <div className="installer-head">
        <label htmlFor="install-agent">Install for</label>
        <select
          id="install-agent"
          value={agent}
          onChange={(event) => {
            setAgent(event.target.value as keyof typeof agents);
            setStatus("");
          }}
        >
          {Object.keys(agents).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>

      <div className="command-box">
        <pre>
          <code>{command}</code>
        </pre>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(command);
              setStatus("Copied.");
            } catch {
              setStatus("Select the command and copy it manually.");
            }
          }}
        >
          Copy command
        </button>
      </div>

      <div className="installer-meta">
        <span>use-best</span>
        <span>mcp-audit</span>
        <span>context-budget</span>
        <span className="installer-status" role="status">
          {status}
        </span>
      </div>
    </div>
  );
}
