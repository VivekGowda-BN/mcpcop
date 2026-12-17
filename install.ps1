param([string]$Target = "$HOME\.config\opencode\skills")
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force -Path $Target | Out-Null
foreach ($s in "mcp-audit","use-best","context-budget") {
  $dest = Join-Path $Target $s
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  Copy-Item -Recurse (Join-Path $here "skills\$s") $dest
  Write-Host "installed $s -> $dest"
}
$commands = Join-Path (Get-Item $Target).Parent.FullName 'commands'
New-Item -ItemType Directory -Force -Path $commands | Out-Null
Copy-Item "$here\commands\*.md" $commands
Write-Host "Installed commands. In OpenCode try /bestskillmcp followed by your task."
if (Get-Command python -ErrorAction SilentlyContinue) {
  $ruleDir = (Get-Item $Target).Parent
  if ($ruleDir.Name -eq '.opencode') { $ruleDir = $ruleDir.Parent }
  python (Join-Path $Target 'context-budget/scripts/configure.py') --agent opencode --directory $ruleDir.FullName
  exit $LASTEXITCODE
}
Write-Host 'Context reports are on demand. Use /contextskillmcp settings after installing Python 3.'
