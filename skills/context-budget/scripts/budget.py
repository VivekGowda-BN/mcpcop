#!/usr/bin/env python3
"""Estimate the context cost of MCP tool definitions. Usage: budget.py FILE|-  (tools/list JSON; {"servers":{name:{"tools":[...]}}} also works)
Tokens are an ESTIMATE (characters / 4). Real counts depend on the model's tokenizer."""
import json, sys
from pathlib import Path

def cost(tool):
    return len(json.dumps(tool, ensure_ascii=False)) // 4

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    raw = sys.stdin.read() if sys.argv[1] == "-" else Path(sys.argv[1]).read_text(encoding="utf-8")
    d = json.loads(raw)
    servers = d["servers"] if isinstance(d, dict) and "servers" in d else {"(this server)": d if isinstance(d, list) else d.get("tools", [])}
    servers = {k: (v["tools"] if isinstance(v, dict) else v) for k, v in servers.items()}
    rows, total = [], 0
    for s, tools in servers.items():
        t = sum(cost(x) for x in tools); total += t
        rows.append((t, s, len(tools), sorted(((cost(x), x.get("name", "?")) for x in tools), reverse=True)[:3]))
    print(f"Estimated tool-definition context: ~{total} tokens across {sum(r[2] for r in rows)} tools (estimate: chars/4)\n")
    for t, s, n, top in sorted(rows, reverse=True):
        print(f"{s}: ~{t} tokens, {n} tools. Heaviest: " + ", ".join(f"{nm} (~{c})" for c, nm in top))

if __name__ == "__main__":
    main()
