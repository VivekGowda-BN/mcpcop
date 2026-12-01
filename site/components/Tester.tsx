"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { maxBytes, scan, tooLarge } from "../lib/scan";
import Results from "./Results";
import { copy, examples } from "../lib/content";
export default function Tester() {
  const [remote, setRemote] = useState(false),
    [input, setInput] = useState(""),
    [url, setUrl] = useState("");
  const [result, setResult] = useState<ReturnType<typeof scan> | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const generation = useRef(0);
  function reset() {
    generation.current++;
    setResult(null);
    setError("");
    setBusy(false);
  }
  const example = useCallback(async (file: string) => {
    reset();
    const n = generation.current;
    try {
      const response = await fetch(`/examples/${file}.json`);
      if (!response.ok) throw Error();
      const text = await response.text();
      if (n === generation.current) setInput(text);
    } catch {
      if (n === generation.current) setError("Could not load the example.");
    }
  }, []);
  useEffect(() => {
    const file = new URLSearchParams(window.location.search).get("example");
    if (file && examples.some(([, name]) => name === file)) void example(file);
    return () => { generation.current++; };
  }, [example]);
  async function submit() {
    reset();
    const n = generation.current;
    setBusy(true);
    try {
      let output;
      if (remote) {
        const response = await fetch("/api/inspect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        output = await response.json();
        if (!response.ok) throw Error(output.error);
      } else {
        if (new TextEncoder().encode(input).length > maxBytes)
          throw Error(tooLarge);
        let data;
        try {
          data = JSON.parse(input);
        } catch {
          throw Error("Enter valid JSON or load an example.");
        }
        output = scan(data);
      }
      if (n === generation.current) setResult(output);
    } catch (e) {
      if (n === generation.current)
        setError(e instanceof Error ? e.message : "Inspection failed.");
    } finally {
      if (n === generation.current) setBusy(false);
    }
  }
  return (
    <section id="tester">
      <div className="desk-intro"><small>{copy.tester[0]}</small>
      <h1>{copy.tester[1]}</h1><p>Bring a tools list, server config, or public HTTPS endpoint. Get the matched rule, the exact evidence, and a reason to look closer.</p><p className="desk-note">{copy.static}</p></div>
      <div className="panel">
        <div className="tabs" aria-label="Inspection mode">
          {copy.mode.map((mode, i) => (
            <button
              key={mode}
              aria-pressed={remote === Boolean(i)}
              onClick={() => {
                reset();
                setRemote(Boolean(i));
              }}
            >
              {mode}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {remote ? (
            <>
              <p>{copy.remote}</p>
              <label>
                Server URL
                <input
                  required
                  type="url"
                  value={url}
                  onChange={(e) => {
                    reset();
                    setUrl(e.target.value);
                  }}
                  placeholder="https://example.org/mcp"
                />
              </label>
            </>
          ) : (
            <>
              <p>{copy.paste}</p>
              <div className="examples">
                {examples.map(([label, file]) => (
                  <button
                    key={file}
                    type="button"
                    onClick={() => void example(file)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label>
                Tool definitions or config
                <textarea
                  rows={7}
                  spellCheck={false}
                  value={input}
                  onChange={(e) => {
                    reset();
                    setInput(e.target.value);
                  }}
                  placeholder='{"tools": []}'
                />
              </label>
            </>
          )}
          <button type="submit" disabled={busy}>
            {busy ? "Inspecting…" : remote ? "Inspect server" : "Scan"}
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        {result && <Results result={result} />}
      </div>
    </section>
  );
}
