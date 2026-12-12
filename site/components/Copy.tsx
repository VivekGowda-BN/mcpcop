"use client";
import { useState } from "react";

const agents = { "All five agents": "opencode cursor claude-code antigravity grok", OpenCode: "opencode",
  Cursor: "cursor", "Claude Code": "claude-code", Antigravity: "antigravity", "Grok Build": "grok" };

export default function Copy() {
  const [agent, setAgent] = useState<keyof typeof agents>("All five agents");
  const [status, setStatus] = useState("");
  const command = `npx skills add VivekGowda-BN/mcpcop --agent ${agents[agent]} --copy -y`;
  return <div className="installer">
    <label>Install for <select value={agent} onChange={e => { setAgent(e.target.value as keyof typeof agents); setStatus(""); }}>
      {Object.keys(agents).map(name => <option key={name}>{name}</option>)}
    </select></label>
    <pre><code>{command}</code></pre>
    <button onClick={async () => {
      try { await navigator.clipboard.writeText(command); setStatus("Copied"); }
      catch { setStatus("Select the command above and copy it manually."); }
    }}>Copy command</button> <small role="status">{status}</small>
  </div>;
}
