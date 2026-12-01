"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { maxBytes, scan, tooLarge } from "../lib/scan";
import type { RepoReport } from "../lib/repo";
import Results from "./Results";
import { copy, examples } from "../lib/content";

type Mode = "paste" | "url" | "repo";
const modes: Mode[] = ["paste", "url", "repo"];

export default function Tester() {
  const [mode, setMode] = useState<Mode>("paste"),
    [input, setInput] = useState(""),
    [url, setUrl] = useState(""),
    [repoUrl, setRepoUrl] = useState("");
  const [result, setResult] = useState<
      ReturnType<typeof scan> | RepoReport | null
    >(null),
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
      if (mode === "url") {
        const response = await fetch("/api/inspect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        output = await response.json();
        if (!response.ok) throw Error(output.error);
      } else if (mode === "repo") {
        const response = await fetch("/api/repo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: repoUrl }),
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
      <h1>{copy.tester[1]}</h1><p>Bring a tools list, server config, public HTTPS endpoint or GitHub repository. Get a plain-language explanation of what it can do, how it does it, and the exact evidence behind each finding.</p><p className="desk-note">{copy.static}</p></div>
      <div className="panel">
        <div className="tabs" aria-label="Inspection mode">
          {modes.map((value, i) => (
            <button
              key={copy.mode[i]}
              aria-pressed={mode === value}
              onClick={() => {
                reset();
                setMode(value);
              }}
            >
              {copy.mode[i]}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {mode === "url" ? (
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
          ) : mode === "repo" ? (
            <>
              <p>{copy.repo}</p>
              <label>
                GitHub repository
                <input
                  required
                  type="url"
                  value={repoUrl}
                  onChange={(e) => {
                    reset();
                    setRepoUrl(e.target.value);
                  }}
                  placeholder="https://github.com/VivekGowda-BN/mcpcop"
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
            {busy
              ? "Inspecting…"
              : mode === "url"
                ? "Inspect server"
                : mode === "repo"
                  ? "Explain repository"
                  : "Scan"}
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        {result && <Results result={result} />}
      </div>
    </section>
  );
}
