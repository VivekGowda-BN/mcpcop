#!/usr/bin/env python3
"""MCPcop audit: static checks on MCP tool definitions or MCP config. Never runs or contacts the server.
Usage: audit_mcp.py FILE|-  [--json]
FILE is either a tools/list result ({"tools":[...]} or a bare list) or an MCP config ({"mcpServers":{...}}).
"""
import json, re, sys
from pathlib import Path

RULES = json.loads((Path(__file__).resolve().parent.parent / "rules" / "risk-rules.json").read_text(encoding="utf-8"))

def walk_strings(node, path):
    """Yield (where, text) for every string in a tool's inputSchema (names, descriptions, defaults, enums)."""
    if isinstance(node, dict):
        for k, v in node.items():
            if isinstance(v, str):
                yield f"{path}.{k}", v
            else:
                if k in ("properties",) and isinstance(v, dict):
                    for pk in v:
                        yield f"{path}.properties.{pk} (name)", pk
                yield from walk_strings(v, f"{path}.{k}")
    elif isinstance(node, list):
        for i, v in enumerate(node):
            if isinstance(v, str):
                yield f"{path}[{i}]", v
            else:
                yield from walk_strings(v, f"{path}[{i}]")

def collect_tool_texts(tool):
    name = tool.get("name", "?")
    out = [(f"tool '{name}' name", name)]
    if isinstance(tool.get("description"), str):
        out.append((f"tool '{name}' description", tool["description"]))
    for key in ("title",):
        if isinstance(tool.get(key), str):
            out.append((f"tool '{name}' {key}", tool[key]))
    for where, t in walk_strings(tool.get("inputSchema", {}), f"tool '{name}' inputSchema"):
        out.append((where, t))
    return out

def collect_config_texts(cfg):
    out = []
    for sname, s in (cfg.get("mcpServers") or cfg.get("servers") or {}).items():
        if not isinstance(s, dict):
            continue
        cmd = " ".join([str(s.get("command", ""))] + [str(a) for a in s.get("args", [])]).strip()
        if cmd:
            out.append((f"server '{sname}' command", cmd))
        if s.get("url"):
            out.append((f"server '{sname}' url", str(s["url"])))
        for k, v in (s.get("env") or {}).items():
            out.append((f"server '{sname}' env {k}", str(v)))
        for k, v in (s.get("headers") or {}).items():
            out.append((f"server '{sname}' header {k}", str(v)))
    return out

def scan(items, scopes):
    findings = []
    for rule in RULES["rules"]:
        if rule["scope"] not in scopes:
            continue
        rx = re.compile(rule["pattern"], re.I | re.S)
        for where, text in items:
            m = rx.search(text)
            if m:
                s = max(0, m.start() - 20)
                ev = text[s:m.end() + 20].replace("\n", " ")
                if rule["id"] == "HID-001":
                    ev = "(invisible character U+%04X found)" % ord(m.group(0)[0])
                elif rule["id"] == "CFG-002":
                    ev = "[credential redacted]"
                findings.append({"rule": rule["id"], "severity": rule["severity"], "title": rule["title"],
                                 "where": where, "evidence": ev[:120], "why": rule["why"]})
    return findings

def score(findings):
    pts = RULES["severity_points"]
    total = min(100, sum(pts[f["severity"]] for f in findings))
    label = next(l["label"] for l in RULES["levels"] if total >= l["min"])
    return total, label

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    as_json = "--json" in sys.argv
    if not args:
        sys.exit(__doc__)
    raw = sys.stdin.read() if args[0] == "-" else Path(args[0]).read_text(encoding="utf-8")
    data = json.loads(raw)
    if isinstance(data, dict) and ("mcpServers" in data or "servers" in data):
        items, scopes, kind = collect_config_texts(data), {"config"}, "MCP config"
    else:
        tools = data if isinstance(data, list) else data.get("tools") or data.get("result", {}).get("tools") or []
        items = [x for t in tools for x in collect_tool_texts(t)]
        scopes, kind = {"text", "long_text"}, f"{len(tools)} tool definitions"
    findings = scan(items, scopes)
    total, label = score(findings)
    if as_json:
        print(json.dumps({"kind": kind, "score": total, "level": label, "findings": findings}, indent=2))
        return
    print(f"MCPcop audit: {kind}\nRisk score: {total}/100  ->  {label}\n")
    order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    for f in sorted(findings, key=lambda f: order[f["severity"]]):
        print(f"[{f['severity'].upper()}] {f['rule']} {f['title']}\n  where:    {f['where']}\n  evidence: {f['evidence']}\n  why:      {f['why']}\n")
    if not findings:
        print("No findings. This does NOT prove the server is safe: these are static pattern checks only.")
    else:
        print("These are pattern checks, not proof. Review each finding yourself before enabling the server.")

if __name__ == "__main__":
    main()
