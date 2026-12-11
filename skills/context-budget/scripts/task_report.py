"""Render an agent's task inventory as a budget. Input is JSON on stdin or in a file."""
import json
import os
import sys
import subprocess
import shutil
from decimal import Decimal, InvalidOperation
from pathlib import Path

from budget import opencode_usage


def number(value):
    n = Decimal(str(value))
    if not n.is_finite() or n < 0:
        raise ValueError("Expected a finite, nonnegative quantity")
    return n


def cell(value):
    return " ".join(str(value).split()).replace("|", r"\|")


def task_report(plan, limit=None, used=None, meters=None):
    prompt = plan["task"].strip()
    if not prompt:
        raise ValueError("No task supplied")
    print("Task:", cell(prompt))
    print("| Item | Kind | Status | Estimated input tokens | Quantity | Service fee |")
    print("|---|---|---|---:|---|---|")
    total = (len(prompt) + 3) // 4
    print(f"| Task text | Input | planned | ~{total} | - | - |")
    incomplete = False
    for item in plan.get("items", []):
        chars = item.get("chars")
        size = None if chars is None else (int(number(chars)) + 3) // 4
        if size is not None:
            total += size
        else:
            incomplete = True
        qty = item.get("quantity")
        kind_text = str(item.get("kind") or "").lower()
        local = any(word in kind_text for word in ("skill", "input", "file"))
        fee = "Free" if item.get("free") is True or local else "Unknown"
        if item.get("rate") is not None and qty is not None and item.get("currency"):
            amount = number(qty) * number(item["rate"])
            fee = "Free" if amount == 0 else f"{amount.normalize():f} {cell(item['currency'])}"
        quantity = "-" if qty is None else f"{number(qty):f} {cell(item['unit'])}"
        tokens = "Unknown" if size is None else f"~{size}"
        kind = cell(item.get("kind") or "Skill/tool")
        print(f"| {cell(item['name'])} | {kind} | {cell(item['status'])} | {tokens} | {quantity} | {fee} |")
    print(f"Known input estimate: ~{total} tokens (characters / 4).")
    if incomplete:
        print("Partial estimate: one or more definition sizes are unknown.")
    if plan.get("output_tokens") is not None:
        forecast = number(plan["output_tokens"])
        print(f"Planned output allowance: {forecast:f} tokens; known input + allowance: ~{total + forecast:f}.")
    print("Future calls, retries and actual output can change the total.")
    if limit:
        print(f"Known task input / context window: ~{100 * total / limit:.2f}% of {limit:,} tokens.")
        if used is not None:
            print(f"Last measured model input: {used:,}/{limit:,} ({100 * used / limit:.2f}%).")
    else:
        print("Model context window unavailable.")
    for label, percent in (meters or {}).items():
        print(f"OpenCode Go {label} window: {percent}% already used (account-wide).")
    for quota in plan.get("quotas", []):
        capacity = number(quota["limit"])
        if capacity and quota.get("unit") == "tokens":
            print(f"Known task input / {cell(quota['window'])} allowance: ~{100 * total / capacity:.2f}% of {capacity:f} tokens.")
    if not plan.get("quotas"):
        print("Task share of five-hour/daily allowance: unavailable without a token-denominated plan limit.")


def go_meters():
    cli = shutil.which("opencode.cmd" if os.name == "nt" else "opencode")
    if not cli or not os.environ.get("OPENCODE_SESSION_ID"):
        return {}
    try:
        response = subprocess.run([cli, "api", "get", "/api/experimental/usage/limits"],
                                  capture_output=True, check=True, timeout=5)
        go = (json.loads(response.stdout).get("data") or {}).get("go") or {}
        return {k: number(go[k]["percent"]) for k in ("rolling", "weekly", "monthly") if k in go}
    except (subprocess.SubprocessError, OSError, ValueError, KeyError, TypeError, InvalidOperation):
        return {}


if __name__ == "__main__":
    try:
        raw = Path(sys.argv[1]).read_text(encoding="utf-8-sig") if len(sys.argv) > 1 and sys.argv[1] != "-" else sys.stdin.read()
        task_report(json.loads(raw), *opencode_usage(), go_meters())
    except (ValueError, OSError, KeyError, TypeError, InvalidOperation) as error:
        sys.exit(f"Cannot produce task budget: {error}")
