---
name: mcp-audit
description: Review a skill, plugin, repository or MCP before installing, enabling or updating it. Use automatically for agent-mediated install requests, or on demand via /scanskillmcp, /skillmcpscan or /mcp-audit. Explain the static review score and deductions.
---

# /scanskillmcp [URL or file]

For an install, enable, or update request, run this review **before** downloading, cloning, installing, enabling, or running the target. Use the public source URL supplied by the user (expand an unambiguous GitHub owner/repo to its HTTPS URL), or the supplied local definition. Ask for the source if unclear. Report the score, deductions, coverage, and documented purpose; wait for the user's decision before proceeding with the reviewed target. If the scan fails, has no usable input, or cannot inspect the intended target, report **not scored** and pause. Scan-only requests never install anything. This workflow applies when the host selects this skill; it cannot intercept a separate terminal or marketplace install.

1. Take the target from either side of the scan command in the user's text or from the current conversation. Ask for a URL or local path only if none is clear.
2. From this skill's directory run `python scripts/scan.py <target>` with the target as one literal argument, never as shell code. For local paths, resolve them relative to the user's project first. Public URLs go to MCPcop's metadata inspector. Local input stays local. Never submit confidential endpoints, tokens, raw definitions or files to a model or remote inspector. Do not fetch a URL yourself, execute repository code or call MCP tools.
3. Lead with the computed **static review score /100**, or **not scored**. Explain the reasons and point deductions in plain language, then the inspected scope, documented purpose, mechanism and suggested use. Use the script's values, not a judgment of your own. Higher means fewer concerns found in the inspected material, not a probability or permission to install. The agent-mode report uses local vocabulary rather than emitting untrusted instructions. Do not invent paths or repeat secret values. Distinguish a pattern in documentation from confirmed runtime behavior.
4. For verbatim names, instructions, entry points and evidence, direct the user to the tester (paste the public URL) or to `python scripts/scan.py <target> --human` **in their own terminal**. Do not run human mode through an agent. Runtime behavior and source-level vulnerabilities are outside a static metadata review.
