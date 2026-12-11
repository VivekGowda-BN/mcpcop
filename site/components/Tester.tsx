"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { maxBytes, scan, tooLarge } from "../lib/scan";
import { readSkill, type RepoReport, type SkillReport } from "../lib/repo";
import Results from "./Results";
import { copy, examples } from "../lib/content";

type Mode = "url" | "paste";

export default function Tester() {
  const [mode, setMode] = useState<Mode>("url"),
    [input, setInput] = useState(""),
    [url, setUrl] = useState("");
  const [result, setResult] = useState<
      ReturnType<typeof scan> | RepoReport | {kind:"document"; document:SkillReport} | null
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
    if (file && examples.some(([, name]) => name === file)) {
      setMode("paste");
      void example(file);
    }
    return () => { generation.current++; };
  }, [example]);
  async function submit() {
    reset();
    const n = generation.current;
    setBusy(true);
    try {
      let output;
      if (mode === "url") {
        const github = ["github.com","www.github.com"].includes(new URL(url).hostname.toLowerCase());
        const response = await fetch(github ? "/api/repo" : "/api/inspect", {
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
          if (!/^\s*(---|#)/.test(input))
            throw Error("Enter valid JSON, a SKILL.md document or load an example.");
        }
        if (data === undefined) {
          output = {kind:"document", document:readSkill("pasted-skill.md", input)};
        } else {
          const manifest = data && typeof data.name === "string" && !("tools" in data || "servers" in data || "mcpServers" in data);
          output = manifest ? {kind:"document", document:readSkill("plugin.json", input)} : scan(data);
        }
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
      <h1>{copy.tester[1]}</h1>
      <h2>Read what it declares. See what it can touch.</h2>
      <p>Inspect a skill, plugin, repository or MCP endpoint. See how it connects or runs, and which passages deserve a closer look. No installation required.</p>
      <a className="button" href="#scan-input">Test your skill / MCP / repo / plugin ↓</a></div>
      <div className="panel" id="scan-input" tabIndex={-1}>
        <small>INSPECTION INPUT</small><h2>What would you like to check?</h2>
        <div className="tabs" aria-label="Inspection mode">
          {(["url","paste"] as const).map(value => (
            <button
              key={value}
              aria-pressed={mode === value}
              onClick={() => {
                reset();
                setMode(value);
              }}
            >
              {value === "url" ? "Public URL" : "Paste JSON / skill"}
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
              <p>Paste a public GitHub skill, plugin or repository URL, or a public HTTPS MCP endpoint.</p>
              <label>
                Repository or server URL
                <input
                  required
                  type="url"
                  value={url}
                  onChange={(e) => {
                    reset();
                    setUrl(e.target.value);
                  }}
                  placeholder="https://github.com/owner/project"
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
                Tool definitions, config, plugin manifest or SKILL.md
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
              : "Scan"}
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        {result && <Results result={result} />}
      </div>
    </section>
  );
}
