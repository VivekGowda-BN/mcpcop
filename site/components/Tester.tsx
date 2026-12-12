"use client";

import { useEffect, useRef, useState } from "react";
import { parseRepoUrl, readSkill } from "../lib/repo";
import { snapshots } from "../lib/snapshots";
import Results from "./Results";
import type { ComponentProps } from "react";

const modes = {
  repo: "GitHub repository",
  mcp: "MCP endpoint",
  file: "Skill file",
};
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
    const sample = snapshots.find(
      (item) => item.id === new URLSearchParams(location.search).get("sample"),
    );
    if (sample) {
      setUrls({
        repo: `https://github.com/${sample.repo}/tree/${sample.ref}`,
        mcp: "",
      });
    }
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
        if (!file || !/\.md$/i.test(file.name))
          throw Error("Choose a Markdown (.md) skill file.");
        if (file.size > 65536)
          throw Error("Choose a skill file no larger than 64 KiB.");
        const text = await file.text();
        if (!text.trim() || text.includes("\0"))
          throw Error("Choose a non-empty Markdown text file.");
        report = {
          kind: "document",
          document: { ...readSkill(file.name, text), kind: "Agent skill" },
        };
      } else {
        const url = urls[mode].trim();
        if (mode === "repo") parseRepoUrl(url);
        const response = await fetch(
          mode === "repo" ? "/api/repo" : "/api/inspect",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
            signal: controller.signal,
          },
        );
        const body = await response.json();
        if (!response.ok) throw Error(body.error || "Could not inspect this URL.");
        report = body;
      }
      if (!controller.signal.aborted) setResult(report);
    } catch (reason) {
      if (!controller.signal.aborted)
        setError(
          reason instanceof Error ? reason.message : "Inspection failed.",
        );
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <section id="tester">
      <div className="shell tester-shell">
        <header className="tester-intro">
          <p className="kicker">Static review</p>
          <h1>Inspect what you&rsquo;re about to install.</h1>
          <p className="tester-sub">
            A public repository, an MCP endpoint, or a skill file. No code is
            run.
          </p>
          <p className="tester-explainer">
            MCPcop reads what the integration declares and reports the rules
            that matched. It does not install packages, execute repository code,
            or call a tool.
          </p>
          <a className="button button-primary" href="#scan-input">
            Start an inspection
          </a>
        </header>

        <div
          className="tester-panel"
          id="scan-input"
          tabIndex={-1}
          aria-busy={busy}
        >
          <h2>What are you inspecting?</h2>
          <div className="source-tabs" role="group" aria-label="Source type">
            {(Object.keys(modes) as Mode[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={mode === key}
                onClick={() => {
                  if (mode !== key) {
                    reset();
                    setFile(null);
                    setMode(key);
                  }
                }}
              >
                {modes[key]}
              </button>
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            {mode === "file" ? (
              <>
                <label htmlFor="skill-file">Markdown skill file</label>
                <input
                  id="skill-file"
                  type="file"
                  required
                  accept=".md,text/markdown"
                  onChange={(event) => {
                    reset();
                    setFile(event.target.files?.[0] ?? null);
                  }}
                />
                <p className="form-hint">
                  Up to 64 KiB. Checked in this browser; the file is not
                  uploaded.
                </p>
              </>
            ) : (
              <>
                <label htmlFor="source-url">{modes[mode]} URL</label>
                <input
                  id="source-url"
                  type="url"
                  required
                  value={urls[mode]}
                  placeholder={
                    mode === "repo"
                      ? "https://github.com/owner/repository"
                      : "https://server.example/mcp"
                  }
                  onChange={(event) => {
                    reset();
                    setUrls({ ...urls, [mode]: event.target.value });
                  }}
                />
                <p className="form-hint">
                  {mode === "repo"
                    ? "Public repositories, directories, and supported files. Nothing is cloned or installed."
                    : "Public HTTPS endpoints. Reads tool definitions without calling a tool."}
                </p>
              </>
            )}

            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? "Inspecting…" : "Run inspection"}
            </button>
          </form>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {busy && (
            <p className="form-status" role="status">
              Reading declarations…
            </p>
          )}
        </div>

        {result && <Results result={result} />}
      </div>
    </section>
  );
}
