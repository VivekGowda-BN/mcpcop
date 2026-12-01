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
