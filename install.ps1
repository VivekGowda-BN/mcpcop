param([string]$Target = "$HOME\.claude\skills")
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force -Path $Target | Out-Null
foreach ($s in "mcp-audit","use-best","context-budget") {
  $dest = Join-Path $Target $s
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  Copy-Item -Recurse (Join-Path $here "skills\$s") $dest
  Write-Host "installed $s -> $dest"
}
Write-Host "Done. Restart your agent, then try /mcp-audit"
