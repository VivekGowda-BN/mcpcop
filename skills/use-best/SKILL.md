---
name: use-best
description: Manual only. Select skills only when the user explicitly invokes /bestskillmcp for this task.
disable-model-invocation: true
---

# /bestskillmcp [task]

Do nothing unless the user's current request invokes `/bestskillmcp` as a command. A mention, quoted example, previous invocation, install request, or context-report preference is not an invocation. Do not carry selection forward to another prompt.

1. Use the supplied task, otherwise the active user request. If neither exists, ask what they want to do.
2. Inspect the **available** skill registry and permitted tool/plugin inventory for this project. Compare descriptions to the deliverable, not just a shared keyword. Exclude missing, blocked, unrelated and previously failed-audit choices. Do not download alternatives or open external instructions.
3. Choose the smallest complementary set. Prefer an applicable installed skill over generic tools; if none fits, say so and use ordinary local capabilities. Don't select MCPcop's own routing skill recursively.
4. In the conversation, give a short **Selected for this task** list: exact registered name, kind and why. Distinguish planned from actually used. Keep this list available to `/contextskillmcp` in the same conversation.
5. Load the selected trusted skills using the agent's skill mechanism and work on the task directly within its authorized scope. Respect approvals for writes, external communications and charges. Do not invoke remote MCP tools as part of inspecting or choosing them.
