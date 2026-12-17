import rules from "./risk-rules.json";
import { scoreFindings } from "./score";
import { analyzeConfig, analyzeTools, type Analysis } from "./analyze";
export const maxBytes = 1024 * 1024;
export const tooLarge = "Input exceeds the inspection limits.";
export function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
const invisible = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/gu;
const visible = (text: string) =>
  text.replace(
    invisible,
    (c) => `[U+${c.charCodeAt(0).toString(16).toUpperCase()}]`,
  );
const patterns = rules.rules.map((rule) => ({
  ...rule,
  rx: new RegExp(rule.pattern, "isu"),
}));
export type Finding = {
  rule: string;
  severity: string;
  title: string;
  where: string;
  evidence: string;
  why: string;
};
function finding(rule: typeof patterns[number], where: string, value: string, hit: RegExpExecArray): Finding {
  const evidence = rule.id === "CFG-002" ? "[credential redacted]" : visible(value
    .slice(Math.max(0, hit.index - 20), hit.index + hit[0].length + 20)
    .replace(/\n/g, " ").slice(0, 120));
  return {rule: rule.id, severity: rule.severity, title: rule.title,
    where: visible(where.slice(0, 500)), evidence, why: rule.why};
}

export function artifactFindings(path: string, text: string): Finding[] {
  // One example per rule per file. Long manuals are normal, unlike long tool descriptions.
  const matches = new Map<string, Finding>();
  for (let start = 0; start < text.length; start += 2048) {
    const chunk = text.slice(start, start + 2560);
    for (const rule of patterns) {
      if (rule.scope === "long_text" || matches.has(rule.id)) continue;
      const hit = rule.rx.exec(chunk);
      if (hit) {
        const line = text.slice(0, start + hit.index).split("\n").length;
        matches.set(rule.id, finding(rule, `${path}:${line}`, chunk, hit));
      }
    }
  }
  return [...matches.values()].sort((a,b) => rules.severity_points[b.severity] - rules.severity_points[a.severity]);
}
export function scan(data: unknown) {
  const encoder = new TextEncoder();
  if (encoder.encode(JSON.stringify(data)).length > maxBytes)
    throw Error(tooLarge);
  const config = object(data) && ("mcpServers" in data || "servers" in data);
  const findings: Finding[] = [];
  let analysis: Analysis;
  let hasInput = false;
  const severity: Record<string, number> = rules.severity_points;
  function inspect(where: string, value: unknown) {
    if (typeof value !== "string" || !value.trim()) return;
    hasInput = true;
    for (const rule of patterns) {
      if ((rule.scope === "config") !== config) continue;
      const hit = rule.rx.exec(value);
      if (!hit) continue;
      if (findings.length >= 1000) throw Error(tooLarge);
      findings.push(finding(rule, where, value, hit));
    }
  }
  function walk(value: unknown, path: string, depth: number) {
    if (depth > 64) throw Error(tooLarge);
    if (typeof value === "string") inspect(path, value);
    else if (Array.isArray(value))
      value.forEach((v, i) => walk(v, `${path}[${i}]`, depth + 1));
    else if (object(value))
      for (const [key, v] of Object.entries(value)) {
        if (key === "properties" && object(v))
          for (const name of Object.keys(v))
            inspect(`${path}.properties.${name} (name)`, name);
        walk(v, `${path}.${key}`, depth + 1);
      }
  }
  if (config) {
    const servers = data.mcpServers ?? data.servers;
    if (!object(servers)) throw Error("Expected a server configuration.");
    for (const [name, s] of Object.entries(servers)) {
      if (!object(s)) throw Error("Invalid server configuration.");
      const prefix = `server '${name}'`;
      inspect(
        `${prefix} command`,
        [s.command, ...(Array.isArray(s.args) ? s.args : [])]
          .filter(Boolean)
          .join(" "),
      );
      inspect(`${prefix} url`, s.url);
      for (const [field, label] of [
        ["env", "env"],
        ["headers", "header"],
      ]) {
        const values = s[field];
        if (object(values))
          for (const [key, v] of Object.entries(values))
            inspect(`${prefix} ${label} ${key}`, v);
      }
    }
    analysis = analyzeConfig(servers as Record<string, unknown>);
  } else {
    const tools = Array.isArray(data)
      ? data
      : object(data)
        ? (data.tools ?? (object(data.result) ? data.result.tools : null))
        : null;
    if (!Array.isArray(tools))
      throw Error("Expected a tools list or an MCP config.");
    if (tools.length > 200) throw Error(tooLarge);
    for (const tool of tools) {
      if (!object(tool) || typeof tool.name !== "string")
        throw Error("Expected a tool with a name.");
      if (encoder.encode(JSON.stringify(tool)).length > 100 * 1024)
        throw Error(tooLarge);
      const prefix = `tool '${tool.name}'`;
      for (const field of ["name", "description", "title"])
        inspect(`${prefix} ${field}`, tool[field]);
      walk(tool.inputSchema, `${prefix} inputSchema`, 0);
    }
    analysis = analyzeTools(tools);
  }
  const safetyScore = scoreFindings(findings, hasInput);
  const score = 100 - (safetyScore ?? 100); // Preserve the existing risk-score API.
  findings.sort((a, b) => severity[b.severity] - severity[a.severity]);
  return {
    kind: "mcp" as const,
    score,
    safetyScore,
    level: rules.levels.find((l) => score >= l.min)!.label,
    findings,
    analysis,
  };
}
