import { fetch as request } from "undici";
import { dispatcher, target } from "./ssrf";
import { maxBytes, object, scan, tooLarge } from "./scan";
export const notMcp = "Not an MCP server";
function message(text: string, id: number) {
  let msg;
  try {
    msg = JSON.parse(text);
  } catch {
    throw Error(notMcp);
  }
  if (!object(msg) || msg.jsonrpc !== "2.0") throw Error(notMcp);
  if (msg.id !== id) return;
  if (!object(msg.result)) throw Error(notMcp);
  return msg.result;
}
export async function streamResult(
  stream: ReadableStream<Uint8Array>,
  id: number,
  budget: { left: number },
) {
  const reader = stream.getReader(),
    decoder = new TextDecoder();
  let pending = "",
    data: string[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw Error(notMcp);
      budget.left -= value.byteLength;
      if (budget.left < 0) throw Error(tooLarge);
      pending += decoder.decode(value, { stream: true });
      const lines = pending.split("\n");
      pending = lines.pop()!;
      for (const raw of lines) {
        const line = raw.replace(/\r$/, "");
        if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
        if (!line && data.length) {
          const result = message(data.join("\n"), id);
          data = [];
          if (result) return result;
        }
      }
    }
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
export async function readBody(
  stream: ReadableStream<Uint8Array> | null,
  limit: number,
) {
  if (!stream) return "";
  const reader = stream.getReader(),
    decoder = new TextDecoder();
  let size = 0,
    text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw Error(tooLarge);
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}
export function admitted(ip: string, now = Date.now()) {
  for (const [key, bucket] of buckets)
    if (bucket.until <= now) buckets.delete(key);
  let bucket = buckets.get(ip);
  if (!bucket) {
    if (buckets.size >= 10000) return false;
    bucket = { until: now + 3600000, count: 0 };
    buckets.set(ip, bucket);
  }
  return ++bucket.count <= 10;
}
const buckets = new Map<string, { until: number; count: number }>();
export function outgoingStatus(status: number) {
  if (status >= 300 && status < 400) throw Error("Server redirected");
  if (status === 401 || status === 403) throw Error("Needs authentication");
  if (status < 200 || status >= 300) throw Error(notMcp);
}
export async function inspect(raw: unknown, signal: AbortSignal) {
  const url = target(raw),
    agent = dispatcher();
  let id = 0,
    session = "",
    version = "2025-03-26";
  const budget = { left: maxBytes };
  async function rpc(
    method: "initialize" | "notifications/initialized" | "tools/list",
    params?: unknown,
  ) {
    const notification = method === "notifications/initialized";
    const response = await request(url, {
      dispatcher: agent,
      method: "POST",
      redirect: "manual",
      signal,
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...(session ? { "mcp-session-id": session } : {}),
        ...(method !== "initialize" ? { "mcp-protocol-version": version } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        ...(notification ? {} : { id: ++id }),
        method,
        params,
      }),
    });
    outgoingStatus(response.status);
    if (method === "initialize")
      session = response.headers.get("mcp-session-id") ?? "";
    const type = response.headers.get("content-type")?.split(";")[0].trim();
    const stream = response.body as ReadableStream<Uint8Array> | null;
    if (!notification && type === "text/event-stream" && stream)
      return streamResult(stream, id, budget);
    const body = await readBody(stream, budget.left);
    budget.left -= Buffer.byteLength(body);
    if (notification) return {};
    if (type === "application/json") {
      const result = message(body, id);
      if (result) return result;
    }
    throw Error(notMcp);
  }
  try {
    const init = await rpc("initialize", {
      protocolVersion: version,
      capabilities: {},
      clientInfo: { name: "MCPcop", version: "1" },
    });
    if (
      typeof init.protocolVersion !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(init.protocolVersion)
    )
      throw Error(notMcp);
    version = init.protocolVersion;
    await rpc("notifications/initialized");
    const tools: unknown[] = [];
    let cursor: unknown;
    for (let page = 0; page < 5; page++) {
      const list = await rpc("tools/list", cursor ? { cursor } : {});
      if (!Array.isArray(list.tools)) throw Error(notMcp);
      if (tools.length + list.tools.length > 200) throw Error(tooLarge);
      tools.push(...list.tools);
      cursor = list.nextCursor;
      if (!cursor) return scan(tools);
      if (typeof cursor !== "string") throw Error(notMcp);
    }
    throw Error(tooLarge);
  } finally {
    await agent.destroy();
  }
}
