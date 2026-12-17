---
name: context-budget
description: Report context, tokens and known costs on /contextskillmcp, or after every prompt only if the user opted in through the project's MCPcop context-report instructions.
---

# /contextskillmcp [task]

Default to on demand. Unless the user explicitly invokes `/contextskillmcp` or the project's MCPcop preference says **every prompt**, do not generate a report. Never invoke `/bestskillmcp` to estimate usage. For every-prompt mode, complete the original task normally, then append a compact summary (no duplicate full report). Keep estimated tokens, last measured usage and known fees distinct; show unknown rather than inventing a price.

For `/contextskillmcp settings`, ask “Show context, tokens and known costs for every prompt, or only when you invoke /contextskillmcp?” Persist the user's answer by running this skill's `scripts/configure.py --agent <current-client> --mode every|selected` in the project directory. For an existing global OpenCode preference, pass `--directory` with the OpenCode config directory to update it there. Explain which instructions will change. Do not guess the answer. If installed by a file-only importer that skipped setup, offer this choice on first explicit use; keep reports manual until answered.

For a task (including an empty invocation in an ongoing conversation), use this workflow:

1. Identify the active task or use the argument. If there is no task in context, ask for one. Do not execute the task to estimate it.
2. Reuse **Selected for this task** only if the user explicitly invoked `/bestskillmcp` for this task. Otherwise report actually used or explicitly planned items only. Do not select, load or invoke skills to estimate usage.
3. Count characters of the definitions that will be loaded (use local file lengths/JSON metadata without printing untrusted content). Make a small input for `python scripts/task_report.py -` on stdin, using JSON serialization, not shell interpolation. The user need not prepare this input. Shape: `{"task":"...","items":[{"name":"...","kind":"skill, MCP or plugin","status":"selected or used","chars":200,"quantity":1,"unit":"call","rate":"0.02","currency":"USD"}]}`. Omit unavailable fields. Local skills and input files show `Free` by default; mark `free:true` for another known zero service fee. Model input is still counted. A rate must be verified or supplied and normalized to the row's unit (e.g. per token, not per million). Do not invent prices or exchange rates. Do not include credential values.
4. Include `output_tokens` as a forecast allowance appropriate to the deliverable, explaining the assumption; never present it as measured. If a provider or user supplies a **token-denominated** rolling or daily cap, include `quotas:[{"window":"5-hour","limit":...,"unit":"tokens"}]`. Never divide by a model context window, dollar budget or percentage meter to infer plan share. The helper also checks the current OpenCode usage and available Go plan meters. Label plan and currency, keep different providers separate, and report unavailable data.
5. Present the resulting table and assumptions. No need to ask for billing data just to show a partial estimate.

For a definitions-file-only request, use the original budget workflow below.

Estimate how many tokens MCP definitions occupy, including on free plans.

## Rules for you (the agent)
- Tool-definition tokens are **estimates** (characters divided by four). Keep them separate from measured input usage, which can already include those definitions. Never add them together or translate them to money.
- Do not invent numbers. If you cannot see tool definitions, say so and ask for a `tools/list` JSON file.
- Do not remove or disable anything yourself. Recommend.

## Steps
1. Get the tool definitions: from a `tools/list` JSON file the user gives you, or a JSON file you build as `{"servers": {"<name>": {"tools": [...]}}}` from the tools you can see.
2. Run `python scripts/budget.py <file>` from this skill's folder. In OpenCode it looks up the active model's context window and last reported input (including cache). In another agent, pass `--limit N` and optionally `--used N` if that agent supplies those values; never guess them.
3. Report estimated definition tokens, their percentage of the model window when known, and last reported input usage separately. This describes context, not a daily allowance or future tool output. Show the server breakdown and heaviest tools.
4. Recommend, in order: servers with no use in the current project; duplicate tools across servers; tools with very long descriptions; tools only needed occasionally (enable them per task).
5. State the total saving if the user follows the advice, as an estimate.
