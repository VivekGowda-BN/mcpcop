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
