import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test("context setup remembers consent, preserves project instructions and switches back to manual", () => {
  const script = resolve("../skills/context-budget/scripts/configure.py");
  const cwd = mkdtempSync(join(tmpdir(), "mcpcop-context-"));
  const setup = (args: string[], input = "") =>
    execFileSync("python", [script, ...args], { cwd, input, encoding: "utf8" });
  const path = join(cwd, "AGENTS.md");
  try {
    writeFileSync(path, "# Existing project\r\nKeep this rule.\r\n");
    assert.match(setup([]), /Setup deferred/);
    assert.equal(readFileSync(path, "utf8"), "# Existing project\r\nKeep this rule.\r\n");
    assert.match(setup([], "2\n"), /Choose.*every/);
    const every = readFileSync(path, "utf8");
    assert.ok(every.startsWith("# Existing project\r\nKeep this rule.\r\n"));
    assert.match(every, /After each user prompt/);
    assert.doesNotMatch(setup([]), /Choose/);
    assert.equal(readFileSync(path, "utf8"), every);
    setup(["--mode", "selected"]);
    for (const file of ["AGENTS.md", "CLAUDE.md"]) {
      const text = readFileSync(join(cwd, file), "utf8");
      assert.match(text, /only when the user invokes \/contextskillmcp/);
      assert.doesNotMatch(text, /After each user prompt/);
      assert.equal(text.split("<!-- MCPcop context reports -->").length, 2);
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
