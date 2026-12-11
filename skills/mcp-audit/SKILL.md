---
name: mcp-audit
description: Explain and statically check a skill, plugin, MCP or repository. Use for /scanskillmcp, /skillmcpscan, /mcp-audit, or a target URL followed by one of the scan commands.
---

# /scanskillmcp [URL or file]

1. Take the target from either side of the scan command in the user's text or from the current conversation. Ask for a URL or local path only if none is clear.
2. From this skill's directory run `python scripts/scan.py <target>` with the target as one literal argument, never as shell code. For local paths, resolve them relative to the user's project first. Public URLs go to MCPcop's metadata inspector. Local input stays local. Never submit confidential endpoints, tokens, raw definitions or files to a model or remote inspector. Do not fetch a URL yourself, execute repository code or call MCP tools.
3. The agent-mode report uses local vocabulary, counts and matched rule IDs rather than emitting untrusted instructions. Use the user's supplied project/file name as the heading. Describe the documented purpose, mechanism, severity and a practical recommendation. Name each affected component, field or line (for example a server, header or command) without repeating secret values. Distinguish a pattern match from a confirmed vulnerability. If the report is inconclusive, say which information was missing.
4. For verbatim names, instructions, entry points and evidence, direct the user to the tester (paste the public URL) or to `python scripts/scan.py <target> --human` **in their own terminal**. Do not run human mode through an agent. Runtime behavior and source-level vulnerabilities are outside a static metadata review.
