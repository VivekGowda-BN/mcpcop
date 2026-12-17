import { copyFile, mkdir, readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url);
// Publish only the skill definitions and their runtime files, never a working tree.
execFileSync("tar", [
  "-czf", fileURLToPath(new URL("public/mcpcop-skills.tgz", root)),
  "-C", fileURLToPath(new URL("../",root)),
  "skills/mcp-audit/SKILL.md", "skills/mcp-audit/scripts/audit_mcp.py",
  "skills/mcp-audit/rules/risk-rules.json", "skills/use-best/SKILL.md",
  "skills/context-budget/SKILL.md", "skills/context-budget/scripts/budget.py",
  "skills/context-budget/scripts/task_report.py", "skills/mcp-audit/scripts/scan.py",
  "skills/context-budget/scripts/configure.py",
  "commands/bestskillmcp.md", "commands/scanskillmcp.md",
  "commands/skillmcpscan.md", "commands/contextskillmcp.md",
]);
for (const [source, name] of [
  ["LICENSE", "LICENSE"],
  ["SECURITY.md", "SECURITY"],
]) {
  await copyFile(
    new URL(`../${source}`, root),
    new URL(`public/${name}.txt`, root),
  );
}
await mkdir(new URL("public/examples/", root), { recursive: true });
await copyFile(
  new URL("../skills/mcp-audit/rules/risk-rules.json", root),
  new URL("lib/risk-rules.json", root),
);
for (const file of await readdir(new URL("../examples/", root))) {
  if (file.endsWith(".json"))
    await copyFile(
      new URL(`../examples/${file}`, root),
      new URL(`public/examples/${file}`, root),
    );
}
