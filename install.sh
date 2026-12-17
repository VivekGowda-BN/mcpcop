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
if command -v python3 >/dev/null 2>&1; then
  RULE_DIR="$(dirname "$TARGET")"
  [ "$(basename "$RULE_DIR")" != ".opencode" ] || RULE_DIR="$(dirname "$RULE_DIR")"
  python3 "$TARGET/context-budget/scripts/configure.py" --agent opencode --directory "$RULE_DIR"
else
  echo "Context reports are on demand. Use /contextskillmcp settings to configure them after installing Python 3."
fi
