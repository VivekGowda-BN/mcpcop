#!/usr/bin/env python3
"""Estimate the tokens occupied by MCP tool definitions (characters / 4)."""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path


def opencode_usage():
    """Read only the active session; never substitute cumulative account usage."""
    session = os.environ.get("OPENCODE_SESSION_ID", "")
    cli = shutil.which("opencode.cmd" if os.name == "nt" else "opencode")
    if not cli or not re.fullmatch(r"ses_[A-Za-z0-9_-]+", session):
        return None, None

    def get(path):
        result = subprocess.run([cli, "api", "get", path], capture_output=True,
                                timeout=5, check=True)
        return json.loads(result.stdout)["data"]

    base = "/api/session/" + session
    limit = None
    try:
        active = get(base)["model"]
        models = get("/api/model")
        model = next(m for m in models if m["id"] == active["id"]
                     and m["providerID"] == active["providerID"])
        limit = model["limit"]["context"]
        # This API returns newest first. An in-progress step has no usage yet.
        for message in get(base + "/message?limit=6"):
            if message["type"] == "compaction":
                break
            if message["type"] != "assistant" or not message.get("tokens"):
                continue
            source = message["model"]
            if (source["id"], source["providerID"]) != (active["id"], active["providerID"]):
                break
            tokens = message["tokens"]
            cache = tokens.get("cache", {})
            used = tokens["input"] + cache.get("read", 0) + cache.get("write", 0)
            return limit, used
    except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError, StopIteration):
        pass
    return limit, None


def tool_list(value):
    if isinstance(value, dict):
        if "result" in value:
            value = value["result"]
        if isinstance(value, dict):
            value = value.get("tools")
    if not isinstance(value, list) or not all(isinstance(t, dict) and isinstance(t.get("name"), str)
                                              for t in value):
        raise ValueError("Expected tool definitions from tools/list, not a server launch config.")
    return value


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", help="tools/list JSON file, or - for stdin")
    parser.add_argument("--limit", type=int, help="model context window in tokens")
    parser.add_argument("--used", type=int, help="measured input tokens, including cached input")
    args = parser.parse_args()
    if args.limit is not None and args.limit <= 0:
        parser.error("--limit must be positive")
    if args.used is not None and (args.used < 0 or args.limit is None):
        parser.error("--used requires a nonnegative count and --limit")
    try:
        raw = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8-sig")
        data = json.loads(raw)
        servers = data.get("servers", {"(this server)": data}) if isinstance(data, dict) else {"(this server)": data}
        if not isinstance(servers, dict):
            raise ValueError("Expected a mapping of server names to tool lists.")
        rows = []
        for name, value in servers.items():
            sizes = [(len(json.dumps(t, ensure_ascii=False)) // 4, t["name"]) for t in tool_list(value)]
            rows.append((sum(size for size, _ in sizes), name, len(sizes), sorted(sizes, reverse=True)[:3]))
    except (OSError, ValueError) as error:
        parser.exit(2, f"Cannot read tool definitions: {error}\n")

    total = sum(row[0] for row in rows)
    print(f"Estimated tool-definition context: ~{total} tokens across {sum(r[2] for r in rows)} tools (estimate: chars/4)")
    limit, used = (args.limit, args.used) if args.limit is not None else opencode_usage()
    if limit and limit > 0:
        print(f"Tool definitions alone: ~{100 * total / limit:.2f}% of the {limit:,}-token context window.")
        if used is not None:
            label = "Last reported OpenCode input" if args.limit is None else "Supplied input usage"
            print(f"{label}: {used:,} / {limit:,} tokens ({100 * used / limit:.2f}%).")
        else:
            print("Current input usage unavailable.")
    else:
        print("Context limit unavailable. Pass --limit TOKENS to show a percentage.")
    for amount, name, count, top in sorted(rows, reverse=True):
        print(f"{name}: ~{amount} tokens, {count} tools. Heaviest: " +
              ", ".join(f"{tool} (~{size})" for size, tool in top))


if __name__ == "__main__":
    main()
