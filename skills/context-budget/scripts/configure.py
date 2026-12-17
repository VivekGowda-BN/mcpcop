"""Set MCPcop's context-report preference in the current project's IDE instructions."""
import argparse
import os
import tempfile
from pathlib import Path


START = "<!-- MCPcop context reports -->"
END = "<!-- end MCPcop context reports -->"
MODES = {
    "selected": "Use context-budget only when the user invokes /contextskillmcp. Do not append reports to other replies.",
    "every": "After each user prompt, append one brief MCPcop context-budget report to the answer: estimated input tokens, measured context usage if available, and known cost or 'unknown'. Follow the installed context-budget skill. If this prompt requested a full report, do not add a second one.",
}
AGENTS = ("opencode", "cursor", "claude-code", "antigravity", "grok")


def configure(agents, mode=None, directory=Path(".")):
    paths = {directory / ("CLAUDE.md" if agent == "claude-code" else "AGENTS.md") for agent in agents}
    documents = {}
    saved = set()
    for path in sorted(paths):
        if path.is_symlink():
            raise ValueError(f"{path} is a symlink; configure the project instructions manually.")
        raw = path.read_bytes() if path.exists() else b""
        text = raw.decode("utf-8")
        start, end = text.find(START), text.find(END)
        if start != -1 or end != -1:
            if start < 0 or end < start or text.count(START) != 1 or text.count(END) != 1:
                raise ValueError(f"Ambiguous MCPcop settings in {path}; no files changed.")
            body = text[start:end]
            previous = next((key for key, instruction in MODES.items() if instruction in body), None)
            if previous is None:
                raise ValueError(f"Unrecognized MCPcop settings in {path}; no files changed.")
            saved.add(previous)
        documents[path] = text

    if not mode and len(saved) == 1:
        mode = saved.pop()
    if not mode:
        print("When should MCPcop show context, tokens and known costs?")
        print("  1. Selected prompts only (type /contextskillmcp)")
        print("  2. Every prompt (append a short report)")
        print("Your choice updates a marked section in " + ", ".join(map(str, documents)) + ".")
        try:
            answer = input("Choose [1/2, default 1]: ").strip()
        except EOFError:
            print("Setup deferred. Reports are on demand until you choose a mode.")
            return
        if answer not in ("", "1", "2"):
            raise ValueError("Choose 1 or 2; no files changed.")
        mode = "every" if answer == "2" else "selected"

    for path, text in documents.items():
        nl = "\r\n" if "\r\n" in text else "\n"
        block = nl.join((
            START, MODES[mode],
            "Use skill selection only on the user's explicit /bestskillmcp command.",
            "Before installing, updating, or enabling a skill or MCP for the user, review its source with mcp-audit first. Show the static review score or 'not scored', reasons and scope, then wait for the user's decision.",
            END,
        ))
        if START in text:
            head, _, rest = text.partition(START)
            updated = head + block + rest.partition(END)[2]
        else:
            updated = text + (nl * 2 if text else "") + block + nl
        if updated == text:
            continue
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
            tmp.write(updated.encode("utf-8"))
        try:
            if path.exists():
                if path.read_bytes() != text.encode("utf-8"):
                    raise ValueError(f"{path} changed during setup; retry.")
                os.chmod(tmp.name, path.stat().st_mode)
            os.replace(tmp.name, path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)
    print(f"MCPcop reports: {mode}. Start a new agent session for the setting to take effect.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--agent", nargs="+", choices=AGENTS, default=AGENTS)
    parser.add_argument("--mode", choices=MODES)
    parser.add_argument("--directory", type=Path, default=Path("."), help="Host instructions directory (default: current project)")
    args = parser.parse_args()
    try:
        configure(args.agent, args.mode, args.directory)
    except (OSError, ValueError) as error:
        parser.exit(2, f"Context setup: {error}\n")
