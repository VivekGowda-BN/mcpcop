import { fetch as request } from "undici";
import { readBody } from "./inspect";
import {
  parseRepoUrl,
  readSkill,
  summarizeRepo,
  type RepoReport,
  type SkillReport,
} from "./repo";

const api = "https://api.github.com";
const tooLarge = "Repository is too large to read.";
export const repoError = {
  notFound: "Repository not found or private.",
  rate: "GitHub rate limit reached. Try again later.",
  unreadable: "GitHub could not be read.",
  tooLarge,
};
const maxFiles = 8;
const maxFileBytes = 64 * 1024;

function parseObject(text: string, message: string) {
  try {
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object") throw Error();
    return value as Record<string, unknown>;
  } catch {
    throw Error(message);
  }
}

export async function inspectRepo(raw: unknown, signal: AbortSignal) {
  const location = parseRepoUrl(raw);
  // Hosts are fixed and every path segment is encoded, so no user-controlled
  // destination reaches the network. Redirects are refused.
  const get = async (url: string, limit: number, accept: string) => {
    const response = await request(url, {
      method: "GET",
      redirect: "manual",
      signal,
      headers: {
        accept,
        "user-agent": "MCPcop",
        "x-github-api-version": "2022-11-28",
      },
    });
    if (response.status >= 300 && response.status < 400)
      throw Error("Repository moved. Open the new URL.");
    if (response.status === 403 || response.status === 429)
      throw Error(repoError.rate);
    if (response.status === 404) throw Error(repoError.notFound);
    if (response.status < 200 || response.status >= 300)
      throw Error(repoError.unreadable);
    try {
      return await readBody(
        response.body as ReadableStream<Uint8Array> | null,
        limit,
      );
    } catch {
      throw Error(tooLarge);
    }
  };
  const repoPath = `${encodeURIComponent(location.owner)}/${encodeURIComponent(location.repo)}`;
  const meta = parseObject(
    await get(
      `${api}/repos/${repoPath}`,
      maxFileBytes,
      "application/vnd.github+json",
    ),
    repoError.unreadable,
  );
  const branch = location.ref || String(meta.default_branch || "main");
  if (
    !branch ||
    branch.length > 255 ||
    branch.split("/").some((part) => part === "." || part === "..")
  )
    throw Error(repoError.unreadable);
  const tree = parseObject(
    await get(
      `${api}/repos/${repoPath}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      2 * 1024 * 1024,
      "application/vnd.github+json",
    ),
    repoError.unreadable,
  );
  if (!Array.isArray(tree.tree)) throw Error(repoError.unreadable);
  if (tree.truncated || tree.tree.length > 20000) throw Error(tooLarge);
  const all: string[] = [];
  const known = new Set<string>();
  for (const entry of tree.tree) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    if (item.type !== "blob" || typeof item.path !== "string") continue;
    if (/(^|\/)(node_modules|graphify-out|\.next|dist|build|coverage|vendor)\//.test(item.path)) continue;
    known.add(item.path);
    if (!/(^|\/)(SKILL\.md|plugin\.json|manifest\.json|package\.json|README\.md)$/i.test(item.path)) continue;
    if (
      location.path &&
      item.path !== location.path &&
      !item.path.startsWith(`${location.path}/`)
    )
      continue;
    all.push(item.path);
  }
  const priority = (path: string) => /SKILL\.md$/i.test(path) ? 0 : /(?:plugin|manifest)\.json$/i.test(path) ? 1 : 2;
  all.sort(
    (a, b) =>
      priority(a) - priority(b) ||
      a.split("/").length - b.split("/").length ||
      a.localeCompare(b),
  );
  const skills: SkillReport[] = [];
  let attempts = 0;
  for (const path of all) {
    if (skills.length >= maxFiles || attempts >= maxFiles + 4) break;
    attempts++;
    let source: string;
    try {
      source = await get(
        `https://raw.githubusercontent.com/${location.owner}/${location.repo}/${encodeURIComponent(branch)}/${path
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`,
        maxFileBytes,
        "text/plain",
      );
    } catch (e) {
      if (e instanceof Error && e.message === tooLarge) continue;
      throw e;
    }
    skills.push(readSkill(path, source, known));
  }
  return summarizeRepo(
    location,
    {
      description: typeof meta.description === "string" ? meta.description : "",
      default_branch: branch,
      stars:
        typeof meta.stargazers_count === "number" ? meta.stargazers_count : 0,
      language: typeof meta.language === "string" ? meta.language : "",
    },
    skills,
    known.size,
    all.length,
    Math.max(0, all.length - skills.length),
  ) as RepoReport;
}
