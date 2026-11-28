#!/usr/bin/env sh
# Copies the MCPcop skills into an agent's skills folder. Default: Claude Code.
set -e
TARGET="$HOME/.claude/skills"
[ "$1" = "--target" ] && [ -n "$2" ] && TARGET="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$TARGET"
for s in mcp-audit use-best context-budget; do
  rm -rf "$TARGET/$s"
  cp -R "$HERE/skills/$s" "$TARGET/$s"
  echo "installed $s -> $TARGET/$s"
done
echo "Done. Restart your agent, then try /mcp-audit"
