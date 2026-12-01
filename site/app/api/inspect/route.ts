import { admitted, inspect, notMcp, readBody } from "../../../lib/inspect";
import { tooLarge } from "../../../lib/scan";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const ip =
    process.env.VERCEL === "1"
      ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
        "unknown"
      : "local";
  const reply = (value: unknown, status = 200) =>
    Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
  if (!admitted(ip))
    return reply({ error: "Rate limited. Try again in an hour." }, 429);
  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(8000)]);
  const cancel = () => void reader.cancel().catch(() => {});
  const reader = req.body?.getReader();
  if (!reader) return reply({ error: "Invalid URL" }, 400);
  signal.addEventListener("abort", cancel, { once: true });
  try {
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const chunk = await reader.read();
        if (chunk.done) controller.close();
        else controller.enqueue(chunk.value);
      },
      cancel: () => reader.cancel(),
    });
    const text = await readBody(body, 8192);
    let url;
    try {
      url = JSON.parse(text).url;
    } catch {
      throw Error("Invalid URL");
    }
    return reply(await inspect(url, signal));
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    const blocked =
      e instanceof Error &&
      e.cause instanceof Error &&
      e.cause.message === "Blocked address";
    const error = signal.aborted
      ? "Inspection timed out"
      : blocked
        ? "Blocked address"
        : [
              "Invalid URL",
              "Blocked address",
              "Server redirected",
              "Needs authentication",
              tooLarge,
            ].includes(message)
          ? message
          : notMcp;
    return reply(
      { error },
      signal.aborted ? 504 : error === tooLarge ? 413 : 400,
    );
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}
