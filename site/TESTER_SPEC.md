# MCP tester spec

Purpose: anyone can paste an MCP server's tool list, enter its URL, or point at a public GitHub repository and see what it can do, how it works, and which risks were found.

## Honest framing (show in the UI)
"Static pattern checks. 'No issues found' does not mean safe. MCPcop never calls your server's tools." The level labels come from risk-rules.json: No issues found by these checks / Low / Medium / High / Critical risk. Never show "Safe".

## Mode 1: Paste JSON (default, fully in the browser, nothing sent anywhere)
Accepts a `tools/list` result (`{"tools":[...]}`, `{"result":{"tools":[...]}}`, or a bare array) or an MCP config (`{"mcpServers":{...}}`). Runs `lib/scan.ts`. Show "Runs in your browser. Nothing is uploaded." Three example buttons load `examples/poisoned-tools.json`, `clean-tools.json`, `risky-mcp.json`.

## Mode 2: Server URL (remote MCP servers over HTTP only)
Route `POST /api/inspect` with `{ "url": "https://..." }`.
Flow: validate -> JSON-RPC `initialize` -> `notifications/initialized` -> `tools/list` (follow `nextCursor`, max 5 pages) -> run the same scanner on the returned tools -> return findings. Parse both `application/json` and `text/event-stream` responses. Send `Accept: application/json, text/event-stream`. Never send `tools/call` or any other method. No auth headers in v1; servers that need login can be tested with Mode 1. Stdio servers (`npx ...`) cannot be tested by URL; tell the user to paste their tools list or use the skill locally.

## Mode 3: GitHub repo (public skills only)
Route `POST /api/repo` with `{ "url": "https://github.com/owner/repo" }`, optionally `.../tree/<branch>/<path>`. Flow: validate the URL -> read repository metadata and tree through the public GitHub API -> read up to 8 `SKILL.md` files over raw.githubusercontent.com (64 KB each) -> explain each skill from its front matter, headings, list items, documented commands and referenced files. Return "what it does" and "how it was read" text plus per-skill details. Do not clone, install, evaluate or execute repository content. Hosts are fixed, path segments are encoded, redirects are refused, and private repositories are unsupported. All repository text is untrusted and rendered as plain text only.

## Analysis (all modes)
Every result starts with a plain-language explanation: `analyzeTools` groups tool names and descriptions into capability categories (files, commands, network, Git, databases, cloud, messaging, payments, credentials, models, documents); `analyzeConfig` describes each server's transport. The analysis is deterministic and rule-free, then the risk score and matched rules follow. Capability grouping is a reading aid, not a security verdict.

## Security requirements (all mandatory)

1. **SSRF protection.** Allow only `https:` (and `http:` only if the owner enables it). Reject credentials in URL, non-standard ports other than 443/8443, `localhost`, and any IP in loopback, private, link-local (169.254.0.0/16, including cloud metadata 169.254.169.254), CGNAT, multicast, and IPv6 equivalents (::1, fc00::/7, fe80::/10, IPv4-mapped). Check the **resolved IP at connect time** (custom DNS lookup in an undici Agent) to defeat DNS rebinding. Do not follow redirects (`redirect: "manual"`; show "server redirected" as the result). Repository mode never contacts a user-selected host: it builds requests to `api.github.com` and `raw.githubusercontent.com` only and rejects redirects.
2. **Limits.** 8 second total timeout, 1 MB maximum response body, maximum 200 tools, maximum 100 KB per tool text scanned. Abort and report when exceeded.
3. **Rate limit** per IP (for example 10 requests per hour) using the host's KV store or an in-memory fallback. Return 429 with a clear message.
4. **Untrusted output.** Render all fetched or pasted text as plain text (React escaping, in `<code>`), never `dangerouslySetInnerHTML`, never markdown or HTML rendering. Strip or visibly mark invisible characters in evidence snippets.
5. **No LLM on the input.** The scanner is rules only. Do not send fetched text to any AI model.
6. **No storage or logging** of URLs, headers, tool text, or results. Log only an error code and timing.
7. **No secrets.** The route needs no API keys. Security headers: strict CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.
8. **Clear error messages** for: invalid URL, blocked address, timeout, too large, not an MCP server, needs authentication, rate limited.

## Scanner parity
`lib/scan.ts` must produce the same rule IDs, score and level as `skills/mcp-audit/scripts/audit_mcp.py` for every file in `examples/` (see `examples/expected.json`). Differences in regex engines (flags, `\u` escapes) must be handled, not ignored. `tests/parity.test.ts` enforces it.

## Tests required
- Parity against expected.json.
- SSRF: 127.0.0.1, 10.x, 192.168.x, 169.254.169.254, `[::1]`, `localhost`, decimal/hex IP forms, a hostname resolving to a private IP, redirect to a private IP: all blocked.
- Size and timeout limits enforced.
- A tool description containing `<script>` and `<img onerror>` renders as inert text.
- Rate limit returns 429.
