#!/usr/bin/env sh
# Install skills and their sibling slash commands. Default: OpenCode.
set -e
TARGET="$HOME/.config/opencode/skills"
[ "$1" = "--target" ] && [ -n "$2" ] && TARGET="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$TARGET"
for s in mcp-audit use-best context-budget; do
  rm -rf "$TARGET/$s"
  cp -R "$HERE/skills/$s" "$TARGET/$s"
  echo "installed $s -> $TARGET/$s"
done
COMMANDS="$(dirname "$TARGET")/commands"
mkdir -p "$COMMANDS"
cp "$HERE"/commands/*.md "$COMMANDS/"
echo "In OpenCode try /bestskillmcp followed by your task."
