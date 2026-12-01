import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scan } from "../lib/scan";

test("explains what a tools list does", () => {
  const result = scan([
    { name: "read_file", description: "Read a file from disk." },
    { name: "run_command", description: "Execute a shell command." },
    { name: "http_get", description: "Fetch a URL." },
  ]);
  const labels = result.analysis.capabilities.map((c) => c.label);
  assert.deepEqual(labels, [
    "work with files and folders",
    "run commands or code",
    "reach the network",
  ]);
  assert.match(result.analysis.what, /exposes 3 tools/);
  assert.match(result.analysis.what, /work with files and folders/);
  assert.equal(result.analysis.how.length, 3);
});

test("a clean list still gets a plain-language read", () => {
  const result = scan(
    JSON.parse(readFileSync("../examples/clean-tools.json", "utf8")),
  );
  assert.equal(result.kind, "mcp");
  assert.match(result.analysis.what, /2 tools/);
  assert.deepEqual(result.analysis.capabilities, []);
  assert.match(result.analysis.what, /No capability pattern matched/);
});

test("explains how a config starts its servers", () => {
  const result = scan(
    JSON.parse(readFileSync("../examples/risky-mcp.json", "utf8")),
  );
  assert.match(result.analysis.what, /defines 3 MCP servers/);
  assert.ok(
    result.analysis.how.includes("server 'notes' starts a local process with npx."),
  );
  assert.ok(
    result.analysis.how.includes("server 'remote' connects to tools.example.com over HTTP."),
  );
});
