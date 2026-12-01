---
name: context-budget
description: Show how much context the connected MCP tools use and which to remove. Use when the user runs /context-budget, or says the agent is slow, forgetful, expensive, or has too many MCP servers or tools.
---

# /context-budget

Find which MCP tools cost the most context and recommend what to cut.

## Rules for you (the agent)
- All numbers are **estimates** (characters divided by 4). Say so. Never present them as exact tokens.
- Do not invent numbers. If you cannot see tool definitions, say so and ask for a `tools/list` JSON file.
- Do not remove or disable anything yourself. Recommend.

## Steps
1. Get the tool definitions: from a `tools/list` JSON file the user gives you, or a JSON file you build as `{"servers": {"<name>": {"tools": [...]}}}` from the tools you can see.
2. Run `python scripts/budget.py <file>` from this skill's folder.
3. Show the result as a short table: server, tool count, estimated tokens, heaviest tools.
4. Recommend, in order: servers with no use in the current project; duplicate tools across servers; tools with very long descriptions; tools only needed occasionally (enable them per task).
5. State the total saving if the user follows the advice, as an estimate.
6. Suggest running `/use-best <task>` so only the needed tools are used for each task.
