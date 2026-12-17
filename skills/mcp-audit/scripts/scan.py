#!/usr/bin/env python3
"""Review a public URL via MCPcop, or a local JSON/skill file without uploading it."""
import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from audit_mcp import RULES, collect_config_texts, collect_tool_texts, scan, score


def local_report(path):
    with Path(path).open("rb") as file:
        data = file.read(1024 * 1024 + 1)
    if len(data) > 1024 * 1024:
        raise ValueError("File exceeds the 1 MiB limit.")
    text = data.decode("utf-8-sig")
    if not text.strip() or "\0" in text:
        raise ValueError("Expected a non-empty text file.")
    if path.lower().endswith(".md"):
        items = [("Instructions", text)]
        scopes, kind = {"text", "config"}, "Skill instructions"
    else:
        value = json.loads(text)
        if isinstance(value, dict) and ("mcpServers" in value or "servers" in value):
            servers = value.get("mcpServers", value.get("servers"))
            if not isinstance(servers, dict) or not all(isinstance(s, dict) for s in servers.values()):
                raise ValueError("Expected an MCP launch configuration.")
            items, scopes, kind = collect_config_texts(value), {"config"}, "MCP launch configuration"
        elif isinstance(value, dict) and "name" in value and "tools" not in value:
            items, scopes, kind = [("Manifest", text)], {"text", "config"}, "Plugin/package manifest"
        else:
            tools = value if isinstance(value, list) else value.get("result", value).get("tools")
            if not isinstance(tools, list) or not all(isinstance(t, dict) and isinstance(t.get("name"), str) for t in tools):
                raise ValueError("Expected a tools list, MCP config, skill or plugin manifest.")
            items = [item for tool in tools for item in collect_tool_texts(tool)]
            scopes, kind = {"text", "long_text"}, "MCP tool definitions"
    inspected = any(value.strip() for _, value in items)
    return [{"kind": kind, "what": text, "findings": scan(items, scopes), "inspected": inspected}]


def remote_report(target):
    url = urlsplit(target)
    if url.scheme != "https" or not url.hostname or url.username or url.password or url.query or url.fragment:
        raise ValueError("Use a public HTTPS URL without credentials, query parameters or fragments.")
    repo = url.hostname.lower() in ("github.com", "www.github.com")
    endpoint = "https://mcpcop.vercel.app/api/" + ("repo" if repo else "inspect")
    request = Request(endpoint, data=json.dumps({"url": target}).encode(),
                      headers={"Content-Type": "application/json"})
    with urlopen(request, timeout=20) as response:
        raw = response.read(4 * 1024 * 1024 + 1)
    if len(raw) > 4 * 1024 * 1024:
        raise ValueError("Report exceeds inspection limits.")
    report = json.loads(raw)
    if repo:
        print(f"Coverage: {int(report['counts']['skills'])} of {int(report['counts']['total'])} candidate files read.")
        for item in report["skills"]:
            item["inspected"] = item["safetyScore"] is not None
        return report["skills"]
    return [{"kind": "MCP tool definitions", "what": report["analysis"]["what"],
             "how": report["analysis"]["how"], "findings": report["findings"], "inspected": report["safetyScore"] is not None}]


# Fixed, local vocabulary: the agent receives interpretations, never remote prose.
def target_label(target):
    """A user-supplied label; fetched text is never printed by the agent report."""
    if "://" in target:
        parts = urlsplit(target)
        value = f"{parts.netloc}{parts.path}"
    else:
        value = str(Path(target))
    return re.sub(r"[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]", " ", value)[:160]


def redact(text):
    """Keep --human useful without writing credentials to terminal scrollback."""
    for pattern, replacement in [
        (r'(?i)(["\']?(?:authorization|api[_-]?key|token|secret|password|credential)["\']?\s*[:=]\s*["\']?)(?:bearer\s+)?[^"\'\s,}]+', r"\1[redacted]"),
        (r"(?i)\bBearer\s+[A-Za-z0-9._~+/=-]{8,}", "Bearer [redacted]"),
        (r"\b(?:gh[pousr]|github_pat)_[A-Za-z0-9_]{20,}\b", "[redacted]"),
        (r"\bsk-[A-Za-z0-9_-]{16,}\b", "[redacted]"),
        (r"\bAKIA[0-9A-Z]{16}\b", "[redacted]"),
    ]:
        text = re.sub(pattern, replacement, text)
    return text


def explain(item, index, human, label):
    kinds = {"MCP tool definitions", "Agent skill", "Plugin manifest", "Package manifest",
             "Repository documentation", "Skill instructions", "Plugin/package manifest", "MCP launch configuration"}
    kind = item.get("kind") if item.get("kind") in kinds else "Repository document"
    print(f"\n{index}. {kind}")
    print("Target:", label)
    text = " ".join([item.get("what", ""), *item.get("how", []), *item.get("commands", []), *item.get("files", [])])
    if human:
        for line in [item.get("name", ""), item.get("what", ""), *item.get("how", []), *item.get("commands", [])]:
            print(redact(re.sub(r"[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]", " ", line)[:600]))
    meanings = []
    for pattern, name in [
        (r"design|layout|css", "interface design"), (r"audit|security|scan", "inspection"),
        (r"test|verify", "verification"), (r"document|markdown", "documentation"),
        (r"token|budget", "context budgeting"), (r"file|directory", "file access"),
        (r"network|http|fetch", "network access"), (r"weather", "weather lookup"),
        (r"convert|conversion", "conversion"), (r"deploy|build", "building or publishing"),
    ]:
        if re.search(pattern, text, re.I):
            meanings.append(name)
    print("Documented purpose:", ", ".join(meanings) or "not established by these checks")
    print("Mechanism:", {
        "MCP tool definitions": "exposes named operations and declared inputs through the MCP protocol.",
        "MCP launch configuration": "configures a local process or network transport for the agent.",
        "Agent skill": "supplies instructions to the agent when selected.",
        "Skill instructions": "supplies instructions to the agent when selected.",
        "Repository documentation": "describes the project; documentation alone does not establish runtime behavior.",
    }.get(kind, "declares package or plugin metadata, entry points and/or host integration."))
    signals = []
    if item.get("commands"):
        signals.append(f"{len(item['commands'])} documented command example(s)")
    if item.get("files"):
        signals.append(f"{len(item['files'])} referenced implementation file(s)")
    for pattern, detail in [(r"\.py\b|\bpython\b", "Python code"),
                            (r"\bnode\b|\.m?js\b|\bnpm\b", "JavaScript or Node tooling"),
                            (r"\bhooks?\b", "host hooks"), (r"\bshell\b|\bbash\b", "shell commands")]:
        if re.search(pattern, text, re.I):
            signals.append(detail)
    print("Workflow signals:", ", ".join(dict.fromkeys(signals)) or "none established by these checks")
    matched = Counter(f["rule"] for f in item["findings"])
    severities = {f["severity"] for f in item.get("findings", [])}
    for rule in RULES["rules"]:
        if rule["id"] in matched:
            count = matched[rule["id"]]
            points = RULES["severity_points"][rule["severity"]]
            print(f"{rule['title']} ({rule['severity']}, {count} x {points} points deducted). {rule['why']} [{rule['id']}]")
    if not matched and item["inspected"]:
        print("No issues found by these checks.")
    if "critical" in severities:
        print("Suggested use: do not enable or run this until the marked text is removed or explained and the implementation is reviewed.")
    elif "high" in severities:
        print("Suggested use: treat it as untrusted; verify the implementation and require approval for every sensitive action.")
    elif matched:
        print("Suggested use: review the marked passages and grant only the permissions the task needs.")
    else:
        print("Suggested use: no guarantee of safety; review the implementation and grant only the permissions the task needs.")
    print("Scope: static metadata checks only. Runtime behavior and source-level vulnerabilities were not inspected.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target")
    parser.add_argument("--human", action="store_true", help="show source excerpts only in the user's terminal")
    args = parser.parse_args()
    try:
        items = remote_report(args.target) if "://" in args.target else local_report(args.target)
        if not any(item["inspected"] for item in items):
            parser.exit(2, "Not scored: no usable declarations were inspected.\n")
        deductions, _ = score([finding for item in items for finding in item["findings"]])
        print(f"Static review score: {100 - deductions}/100")
        print("Starts at 100; severity-weighted deductions stop at zero. This measures only inspected declarations, not runtime safety.")
        for index, item in enumerate(items, 1):
            explain(item, index, args.human, target_label(args.target))
    except HTTPError as error:
        parser.exit(2, f"Not scored: inspection returned HTTP {error.code}. Check the public URL or retry later.\n")
    except (KeyError, AttributeError, ValueError, TypeError, OSError, URLError):
        parser.exit(2, "Not scored: inspection failed. Check the input format, public URL and inspection limits.\n")


if __name__ == "__main__":
    main()
