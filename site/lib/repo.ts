import { artifactFindings, object, type Finding } from "./scan";
import { scoreFindings } from "./score";
export type RepoLocation = {
  owner: string;
  repo: string;
  ref: string;
  path: string;
};
export type SkillReport = {
  safetyScore: number | null;
  name: string;
  path: string;
  description: string;
  what: string;
  how: string[];
  commands: string[];
  files: string[];
  notes: string[];
  findings: Finding[];
  kind: string;
};
export type RepoReport = {
  safetyScore: number | null;
  kind: "repo";
  repo: {
    label: string;
    url: string;
    description: string;
    branch: string;
    stars: number;
    language: string;
  };
  summary: string;
  how: string[];
  skills: SkillReport[];
  counts: { skills: number; files: number; total: number; skipped: number };
};

export const repoUrlHelp =
  "Enter a GitHub repository URL like https://github.com/owner/repo";

const segment = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

export function parseRepoUrl(raw: unknown): RepoLocation {
  if (typeof raw !== "string" || raw.length > 2048) throw Error(repoUrlHelp);
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw Error(repoUrlHelp);
  }
  const host = url.hostname.toLowerCase();
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash ||
    (host !== "github.com" && host !== "www.github.com")
  )
    throw Error(repoUrlHelp);
  let parts: string[];
  try {
    parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    throw Error(repoUrlHelp);
  }
  if (parts.length < 2) throw Error(repoUrlHelp);
  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, "");
  if (!segment.test(owner) || !segment.test(repo) || repo.endsWith("."))
    throw Error(repoUrlHelp);
  let ref = "";
  let path = "";
  if ((parts[2] === "tree" && parts.length > 3) || (parts[2] === "blob" && parts.length > 4)) {
    ref = parts[3];
    path = parts.slice(4).join("/");
  } else if (parts.length > 2) {
    throw Error(repoUrlHelp);
  }
  if (
    ref.length > 255 ||
    path.length > 512 ||
    ref.split("/").some((part) => part === "." || part === "..") ||
    path.split("/").some((part) => part === "." || part === "..") ||
    /[\u0000-\u001f\\]/.test(`${ref}${path}`)
  )
    throw Error(repoUrlHelp);
  return { owner, repo, ref, path };
}

function frontmatter(text: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(text);
  if (!match) return { fields: {} as Record<string, string>, body: text };
  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (pair)
      fields[pair[1].toLowerCase()] = pair[2]
        .replace(/^["']|["']$/g, "")
        .trim();
  }
  return { fields, body: text.slice(match[0].length) };
}

function paragraph(body: string) {
  const lines = body.split(/\r?\n/);
  let started = false;
  const out: string[] = [];
  for (const line of lines) {
    const text = line.trim();
    if (!started) {
      if (!text || text.startsWith("#") || text.startsWith("```")) continue;
      started = true;
    }
    if (!text) break;
    if (text.startsWith("#") || text.startsWith("```")) break;
    out.push(text);
    if (out.join(" ").length > 400) break;
  }
  return out.join(" ").replace(/[*_`]/g, "").slice(0, 400);
}

const command =
  /^(?:\$\s+|>\s+)?(?:python3?|pip3?|npm|npx|pnpm|yarn|bun|deno|node|sh|bash|zsh|curl|wget|git|gh|uv|uvx|docker|make|mcpcop)\b/i;

function lines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function readSkill(
  path: string,
  source: string,
  known: Set<string> = new Set(),
): SkillReport {
  const { fields, body } = frontmatter(source);
  const heading = /^#\s+(.+)$/m.exec(body)?.[1]?.trim() ?? "";
  const name = (
    fields.name ||
    heading ||
    path.split("/").slice(-2, -1)[0] ||
    "Untitled skill"
  )
    .replace(/[*_`]/g, "")
    .slice(0, 120);
  const description = (fields.description || paragraph(body)).slice(0, 400);
  const sections: { title: string; body: string }[] = [];
  let current: { title: string; body: string } | null = null;
  for (const line of body.split(/\r?\n/)) {
    const title = /^##\s+(.+)$/.exec(line.trim())?.[1]?.trim();
    if (title) {
      current = { title, body: "" };
      sections.push(current);
    } else if (current) current.body += `${line}\n`;
  }
  const stepSections = sections.filter((section) =>
    /\b(steps?|procedure|workflow|usage|instructions?)\b/i.test(section.title),
  );
  const clean = (line: string) =>
    line
      .replace(/^(?:[-*+]|\d+[.)])\s+/, "")
      .replace(/\*\*|__/g, "")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
  const items = (text: string, numbering: RegExp) => {
    const out: string[] = [];
    let current = "";
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (numbering.test(line)) {
        if (current) out.push(current);
        current = clean(line);
      } else if (!line) {
        if (current) out.push(current);
        current = "";
      } else if (current) current = `${current} ${clean(line)}`;
    }
    if (current) out.push(current);
    return out.filter((line) => line.length > 2 && line.length <= 260);
  };
  const numbered = items(
    sections.map((section) => section.body).join("\n"),
    /^\d+[.)]\s+/,
  );
  const bullets = stepSections.length
    ? items(
        stepSections.map((section) => section.body).join("\n"),
        /^[-*+]\s+/,
      )
    : [];
  const steps = numbered.length ? numbered : bullets;
  const how = steps.length
    ? [...new Set(steps)].slice(0, 6)
    : sections
        .map((section) => section.title.replace(/[*_`]/g, ""))
        .filter(
          (title) =>
            !/^(install|installation|license|references?|credits?|faq)$/i.test(
              title,
            ),
        )
        .slice(0, 6)
        .map((title) => `Covers ${title.toLowerCase()}.`);
  const commands: string[] = [];
  const usable = (line: string) =>
    command.test(line) && (line.includes(" ") || line.includes("/"));
  for (const block of body.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) {
    const first = lines(block[1])[0];
    if (first && usable(first)) commands.push(first.slice(0, 160));
  }
  for (const inline of body.matchAll(/`([^`\n]{2,160})`/g))
    if (usable(inline[1].trim())) commands.push(inline[1].trim());
  const referenced = [
    ...new Set(
      [...body.matchAll(/\b[\w@./-]+\.(?:py|sh|mjs|cjs|js|ts|tsx|json|ya?ml|toml|md|txt)\b/g)]
        .map((match) => match[0].replace(/^\.\//, ""))
        .filter((file) => !file.includes("://") && file !== "SKILL.md"),
    ),
  ];
  const paths = [...known];
  const files = referenced
    .map((file) => paths.find((path) => path.endsWith(file)))
    .filter((file): file is string => !!file);
  const findings = artifactFindings(path, source);
  const notes = findings.length
    ? ["Review each marked passage in context before installing. A documented example can match a rule too."]
    : [source.trim() ? "No issues found by these checks. Review the referenced implementation and grant only required permissions." : "No text was available to assess."];
  let kind = /SKILL\.md$/i.test(path) ? "Agent skill" : "Repository documentation";
  let displayName = name, purpose = description;
  if (path.endsWith(".json")) {
    kind = /package\.json$/i.test(path) ? "Package manifest" : "Plugin manifest";
    let manifest;
    try { manifest = JSON.parse(source); } catch { manifest = null; }
    if (object(manifest)) {
      displayName = typeof manifest.name === "string" ? manifest.name.slice(0,120) : path;
      purpose = typeof manifest.description === "string" ? manifest.description.slice(0,400) : `Declares the ${kind.toLowerCase()} for ${displayName}.`;
      for (const field of ["main","module","bin","commands","skills","hooks","mcpServers","permissions","activationEvents","contributes"]) {
        if (field in manifest) how.push(`${field}: ${JSON.stringify(manifest[field]).slice(0,240)}`);
      }
      if (object(manifest.scripts)) {
        for (const [key, value] of Object.entries(manifest.scripts).slice(0,6))
          if (typeof value === "string") commands.push(`${key}: ${value.slice(0,160)}`);
      }
    }
  }
  return {
    kind, findings, safetyScore: scoreFindings(findings, !!source.trim()), name: displayName,
    path,
    description,
    what:
      purpose ||
      "The file has no description. Read the steps and referenced files below.",
    how: how.length ? how : ["No explicit workflow or entry point was found in this file."],
    commands: [...new Set(commands)].slice(0, 6),
    files: [...new Set(files)].slice(0, 8),
    notes: notes.slice(0, 5),
  };
}

export function summarizeRepo(
  location: RepoLocation,
  meta: { description?: string; default_branch?: string; stars?: number; language?: string },
  skills: SkillReport[],
  files: number,
  total: number,
  skipped: number,
): RepoReport {
  const label = `${location.owner}/${location.repo}`;
  const description = String(meta.description || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);
  const names = skills.map((skill) => skill.name);
  let summary = `${
    description
      ? `${description}${/[.!?]$/.test(description) ? "" : "."} `
      : ""
  }`;
  if (!total)
    summary +=
      "No supported skill, manifest or README was found in this scope. Implementation was not inspected.";
  else if (skills.length === total)
    summary += `Reviewed ${total} file${total === 1 ? "" : "s"}: ${names.join(", ")}.`;
  else if (skills.length)
    summary += `Reviewed ${skills.length} of ${total} candidate files: ${names.join(", ")}.`;
  else
    summary += `Found ${total} candidate files, but none could be read within the inspection limits.`;
  return {
    kind: "repo",
    safetyScore: scoreFindings(skills.flatMap(skill => skill.findings), skills.some(skill => skill.safetyScore != null)),
    repo: {
      label,
      url: `https://github.com/${location.owner}/${location.repo}`,
      description,
      branch: String(meta.default_branch || location.ref || "main").slice(0, 120),
      stars: Number.isFinite(meta.stars) ? Number(meta.stars) : 0,
      language: String(meta.language || "").slice(0, 60),
    },
    summary,
    how: [
      "MCPcop read the public tree, selected skill instructions, manifests or documentation, and checked the text against its shared risk rules.",
      "No repository was cloned, no installer was run and no command in these files was executed.",
      "What you see comes from the front matter, headings, steps, commands and referenced files.",
    ],
    skills,
    counts: { skills: skills.length, files, total, skipped },
  };
}
