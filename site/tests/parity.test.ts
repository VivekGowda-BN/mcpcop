import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { scan } from "../lib/scan";
import expected from "../../examples/expected.json";
for (const [name, want] of Object.entries(expected))
  test(name, () => {
    const file = `../examples/${name}`;
    const actual = scan(JSON.parse(readFileSync(file, "utf8")));
    assert.equal(actual.safetyScore, 100 - want.score);
    const skillOutput = execFileSync("python", ["../skills/mcp-audit/scripts/scan.py", file], { encoding: "utf8" });
    assert.ok(skillOutput.includes(`Static review score: ${actual.safetyScore}/100`));
    const python = JSON.parse(
      execFileSync(
        "python",
        ["../skills/mcp-audit/scripts/audit_mcp.py", file, "--json"],
        { encoding: "utf8" },
      ),
    );
    for (const result of [actual, python])
      assert.deepEqual(
        {
          score: result.score,
          level: result.level,
          rules: [
            ...new Set(result.findings.map((f: { rule: string }) => f.rule)),
          ].sort(),
        },
        want,
      );
  });

test("empty tools and server maps are not scored", () => {
  assert.equal(scan([]).safetyScore, null);
  assert.equal(scan({ mcpServers: {} }).safetyScore, null);
});

test("marks local skills and files free without inventing remote prices", () => {
  const plan = {
    task: "inspect a fixture",
    items: [
      { name: "mcp-audit", kind: "skill", status: "used", chars: 40, quantity: 1, unit: "call" },
      { name: "fixture.json", kind: "input file", status: "selected", chars: 40, quantity: 1, unit: "call" },
      { name: "remote mcp", kind: "MCP", status: "selected", chars: 40, quantity: 1, unit: "call" },
    ],
  };
  const out = execFileSync(
    "python",
    ["../skills/context-budget/scripts/task_report.py", "-"],
    { encoding: "utf8", input: JSON.stringify(plan), env: { ...process.env, OPENCODE_SESSION_ID: "" } },
  );
  assert.match(out, /\| mcp-audit \| skill \| used \| ~10 \| 1 call \| Free \|/);
  assert.match(out, /\| fixture\.json \| input file \| selected \| ~10 \| 1 call \| Free \|/);
  assert.match(out, /\| remote mcp \| MCP \| selected \| ~10 \| 1 call \| Unknown \|/);
});

test("redacts hardcoded secrets in scanner output", () => {
  const audit = JSON.parse(
    execFileSync(
      "python",
      ["../skills/mcp-audit/scripts/audit_mcp.py", "../examples/risky-mcp.json", "--json"],
      { encoding: "utf8" },
    ),
  );
  assert.equal(
    audit.findings.find((f: { rule: string }) => f.rule === "CFG-002").evidence,
    "[credential redacted]",
  );
  const human = execFileSync(
    "python",
    ["../skills/mcp-audit/scripts/scan.py", "../examples/risky-mcp.json", "--human"],
    { encoding: "utf8" },
  );
  assert.ok(!human.includes("ghp_") && human.includes("[redacted]"));
});
