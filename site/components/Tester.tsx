"use client";
import { useEffect, useRef, useState } from "react";
import Results from "./Results";
import { parseRepoUrl, readSkill } from "../lib/repo";
import { snapshots } from "../lib/snapshots";
import type { ComponentProps } from "react";

const modes = { repo: "GitHub repository", mcp: "MCP endpoint", file: "Skill file" };
type Mode = keyof typeof modes;
type Result = ComponentProps<typeof Results>["result"];

export default function Tester() {
  const [mode, setMode] = useState<Mode>("repo");
  const [urls, setUrls] = useState({ repo: "", mcp: "" });
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    const sample = snapshots.find(s => s.id === new URLSearchParams(location.search).get("sample"));
    if (sample) setUrls({ repo: `https://github.com/${sample.repo}/tree/${sample.ref}`, mcp: "" });
    return () => request.current?.abort();
  }, []);

  function reset() {
    request.current?.abort();
    setBusy(false);
    setError("");
    setResult(null);
  }
  async function submit() {
    reset();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      let report: Result;
      if (mode === "file") {
        if (!file || !/\.md$/i.test(file.name)) throw Error("Choose a Markdown (.md) skill file.");
        if (file.size > 65536) throw Error("Choose a skill file no larger than 64 KiB.");
        const text = await file.text();
        if (!text.trim() || text.includes("\0")) throw Error("Choose a non-empty Markdown text file.");
        report = { kind: "document", document: { ...readSkill(file.name, text), kind: "Agent skill" } };
      } else {
        const url = urls[mode].trim();
        if (mode === "repo") parseRepoUrl(url);
        const response = await fetch(mode === "repo" ? "/api/repo" : "/api/inspect", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }), signal: controller.signal,
        });
        const body = await response.json();
        if (!response.ok) throw Error(body.error || "Could not inspect this URL.");
        report = body;
      }
      if (!controller.signal.aborted) setResult(report);
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Inspection failed.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return <section id="tester">
    <div className="desk-intro"><small>WORKSPACE / INSPECT</small>
      <h1>Inspection desk<span>.</span></h1>
      <p>Read the instructions, permissions and connections an integration declares before giving it access to your agent.</p>
    </div>
    <div className="panel" id="scan-input" tabIndex={-1}>
      <small>01 / SOURCE</small><h2>What are you inspecting?</h2>
      <div className="tabs" role="group" aria-label="Source type">
        {(Object.keys(modes) as Mode[]).map(key => <button key={key} aria-pressed={mode === key}
          onClick={() => { if (mode !== key) { reset(); setFile(null); setMode(key); } }}>{modes[key]}</button>)}
      </div>
      <form onSubmit={e => { e.preventDefault(); void submit(); }}>
        {mode === "file" ? <>
          <label>Markdown skill file<input type="file" required accept=".md,text/markdown"
            onChange={e => { reset(); setFile(e.target.files?.[0] ?? null); }} /></label>
          <p>Up to 64 KiB. Checked in this browser; the file is never uploaded.</p>
        </> : <>
          <label>{modes[mode]} URL<input type="url" required value={urls[mode]}
            placeholder={mode === "repo" ? "https://github.com/owner/repository" : "https://server.example/mcp"}
            onChange={e => { reset(); setUrls({ ...urls, [mode]: e.target.value }); }} /></label>
          <p>{mode === "repo" ? "Public repositories, directories and supported files. No cloning or installation." : "Public HTTPS endpoints only. Reads tool definitions without calling a tool. No credentials needed."}</p>
        </>}
        <button type="submit" disabled={busy}>{busy ? "Inspecting…" : "Run inspection"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Reading declarations…</p>}
      {result && <Results result={result} />}
    </div>
  </section>;
}
