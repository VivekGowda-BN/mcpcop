import test from "node:test";
import assert from "node:assert/strict";
import { target, checkAnswers } from "../lib/ssrf";
import { readBody, outgoingStatus, streamResult } from "../lib/inspect";
import { scan, maxBytes } from "../lib/scan";
import { POST } from "../app/api/inspect/route";
import undici from "undici";
test("inspects a two-page session using metadata requests only", async (t) => {
  const methods: string[] = [];
  t.mock.method(undici, "fetch", async (_url, options) => {
    const {method, id, params} = JSON.parse(options.body);
    methods.push(method);
    assert.equal(options.redirect, "manual");
    assert.equal(options.headers.accept, "application/json, text/event-stream");
    if (method === "initialize") return Response.json(
      {jsonrpc:"2.0", id, result:{protocolVersion:"2025-03-26"}},
      {headers:{"mcp-session-id":"fixture"}},
    );
    assert.equal(options.headers["mcp-session-id"], "fixture");
    if (method === "notifications/initialized") return new Response(null, {status:202});
    assert.equal(method, "tools/list");
    const result = params.cursor ? {tools:[]} : {tools:[{name:"clock"}],nextCursor:"second"};
    return Response.json({jsonrpc:"2.0",id,result});
  });
  const {inspect} = await import("../lib/inspect");
  const result = await inspect("https://fixture.invalid", AbortSignal.timeout(1000));
  assert.equal(result.score, 0);
  assert.deepEqual(methods, ["initialize","notifications/initialized","tools/list","tools/list"]);
});
test("rejects non-public and disguised destinations", () => {
  for (const host of [
    "127.0.0.1",
    "10.0.0.1",
    "192.168.1.2",
    "169.254.169.254",
    "[::1]",
    "localhost",
    "2130706433",
    "0x7f000001",
    "100.64.0.1",
    "224.0.0.1",
    "[fc00::1]",
    "[fe80::1]",
    "[::ffff:127.0.0.1]",
  ])
    assert.throws(() => target(`https://${host}/`), /Blocked/);
  assert.throws(
    () =>
      checkAnswers([
        { address: "8.8.8.8", family: 4 },
        { address: "10.0.0.1", family: 4 },
      ]),
    /Blocked/,
  );
  assert.throws(() => outgoingStatus(302), /redirected/);
  assert.equal(target("https://example.com:8443").port, "8443");
});
test("bounds bytes and tool counts", async () => {
  await assert.rejects(
    readBody(new Response(new Uint8Array(maxBytes + 1)).body, maxBytes),
    /limits/,
  );
  assert.throws(() => scan(Array(201).fill({ name: "t" })), /limits/);
  assert.throws(
    () => scan([{ name: "t", description: "x".repeat(102400) }]),
    /limits/,
  );
});
test("reads split SSE frames before the remote stream closes", async () => {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const text of [
        ": keep-alive\r\n",
        'data: {"jsonrpc":"2.0","id":1,',
        '"result":{"tools":[]}}\r\n\r\n',
      ])
        controller.enqueue(new TextEncoder().encode(text));
    },
  });
  assert.deepEqual(await streamResult(stream, 1, { left: 1024 }), {
    tools: [],
  });
});
test("route times out a stalled input and rate limits requests", async () => {
  const stalled = new Request("http://test/api/inspect", {
    method: "POST",
    body: new ReadableStream(),
    duplex: "half",
  } as RequestInit);
  // Keep the test process alive while Node's unreferenced timeout is pending.
  const keeper = setInterval(() => {}, 9000);
  try {
    assert.equal((await POST(stalled)).status, 504);
  } finally {
    clearInterval(keeper);
  }
  for (let i = 0; i < 9; i++)
    assert.equal(
      (await POST(new Request("http://test", { method: "POST", body: "{}" })))
        .status,
      400,
    );
  assert.equal(
    (await POST(new Request("http://test", { method: "POST", body: "{}" })))
      .status,
    429,
  );
});
