import { admitted, readBody } from "../../../lib/inspect";
import { inspectRepo, repoError } from "../../../lib/github";
import { repoUrlHelp } from "../../../lib/repo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip =
    process.env.VERCEL === "1"
      ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
        "unknown"
      : "local";
  const reply = (value: unknown, status = 200) =>
    Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
  if (!admitted(`repo:${ip}`))
    return reply({ error: "Rate limited. Try again in an hour." }, 429);
  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(12000)]);
  const reader = req.body?.getReader();
  if (!reader) return reply({ error: repoUrlHelp }, 400);
  const cancel = () => void reader.cancel().catch(() => {});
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
    const text = await readBody(body, 4096);
    let url;
    try {
      url = JSON.parse(text).url;
    } catch {
      throw Error(repoUrlHelp);
    }
    return reply(await inspectRepo(url, signal));
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    const known =
      message === repoUrlHelp ||
      message === repoError.notFound ||
      message === repoError.rate ||
      message === repoError.unreadable ||
      message === repoError.tooLarge ||
      message.startsWith("Repository moved");
    const error = signal.aborted ? "Inspection timed out" : known ? message : repoUrlHelp;
    return reply(
      { error },
      signal.aborted
        ? 504
        : message === repoError.tooLarge
          ? 413
          : message === repoError.notFound
            ? 404
            : message === repoError.rate
              ? 429
              : 400,
    );
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}
