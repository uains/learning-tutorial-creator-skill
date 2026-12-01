# Learning Tutorial Creator installer (Windows PowerShell 5.1+)
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File .\install.ps1      # Interactive
#   .\install.ps1 [location] [name] [mode]                      # Non-interactive (mode 1=skill only, 2=full clone)
#   irm https://raw.githubusercontent.com/uains/learning-tutorial-creator-skill/main/install.ps1 | iex

param(
    [string]$Location = '',
    [string]$Name = '',
    [string]$Mode = ''
)

$ErrorActionPreference = 'Stop'
$RepoUrl = 'https://github.com/uains/learning-tutorial-creator-skill.git'
$DefaultName = 'learning-tutorial-creator-skill'

function Die([string]$message) {
    Write-Host "ERROR: $message" -ForegroundColor Red
    exit 1
}

Write-Host 'Learning Tutorial Creator installer'
Write-Host '===================================='
Write-Host ''

# 0) git check
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Die 'git not found. Install it first: https://git-scm.com/downloads'
}

# 1) Location (parent directory), expands a leading ~
if ([string]::IsNullOrWhiteSpace($Location)) {
    $Location = Read-Host 'Install location (parent directory, default: current directory)'
}
if ([string]::IsNullOrWhiteSpace($Location)) { $Location = (Get-Location).Path }
if ($Location -eq '~') { $Location = $HOME }
if (-not (Test-Path -LiteralPath $Location -PathType Container)) {
    New-Item -ItemType Directory -Path $Location -Force | Out-Null
    Write-Host "(directory created: ${Location})"
}

# 2) Directory name
if ([string]::IsNullOrWhiteSpace($Name)) {
    $Name = Read-Host "Local directory name (default: ${DefaultName})"
}
if ([string]::IsNullOrWhiteSpace($Name)) { $Name = $DefaultName }
$Dest = Join-Path $Location $Name

# 3) Existence check: abort when the target exists and is not empty (an empty dir is fine)
if (Test-Path -LiteralPath $Dest) {
    $hasContent = (Get-ChildItem -LiteralPath $Dest -Force | Measure-Object).Count -gt 0
    if ($hasContent) {
        Die "directory already exists and is not empty: ${Dest} (choose another name or location)"
    }
}

# 4) Install mode: 1 = skill only (sparse checkout), 2 = full clone
if ([string]::IsNullOrWhiteSpace($Mode)) {
    $Mode = Read-Host 'Install mode [1/2, default 1] (1 = skill only, sparse checkout, recommended; 2 = full clone with tutorials)'
}
if ([string]::IsNullOrWhiteSpace($Mode)) { $Mode = '1' }

Write-Host ''
switch ($Mode) {
    '2' {
        Write-Host "Full clone into ${Dest} ..."
        git clone --depth 1 $RepoUrl $Dest
        if ($LASTEXITCODE -ne 0) { Die 'clone failed (check network and permissions)' }
        $ModeLabel = 'full clone (includes the awesome/ tutorial collection)'
    }
    default {
        Write-Host "Sparse clone into ${Dest} ..."
        git clone --filter=blob:none --sparse $RepoUrl $Dest
        if ($LASTEXITCODE -ne 0) { Die 'clone failed (check network and permissions)' }
        git -C $Dest sparse-checkout set --no-cone '/*' '!/awesome'
        if ($LASTEXITCODE -ne 0) { Die 'failed to configure sparse checkout' }
        $ModeLabel = 'skill only (sparse checkout, no awesome/)'
    }
}

Write-Host ''
Write-Host '✅ Install complete' -ForegroundColor Green
Write-Host "   Location: ${Dest}"
Write-Host "   Mode: ${ModeLabel}"

# 5) Node check (the progress script requires Node.js >= 18)
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeMajor = [int]((node -p 'process.versions.node').Split('.')[0])
    if ($nodeMajor -lt 18) {
        Write-Host "⚠️  Node.js is too old ($(node -v)): the progress script requires >= 18" -ForegroundColor Yellow
    }
}
else {
    Write-Host '⚠️  Node.js not found: the progress script requires Node.js >= 18 (https://nodejs.org)' -ForegroundColor Yellow
}

Write-Host ''
Write-Host 'Next: connect your AI tool (see the repository README)'
Write-Host '  Qoder / Claude Code (requires symlink permission; use a Junction if unavailable):'
Write-Host "    New-Item -ItemType Junction -Path .qoder/skills/learning-tutorial-creator -Target `"$Dest`""
Write-Host '  Cursor: copy adapters/cursor/learning-tutorial-creator.mdc into .cursor/rules/'
Write-Host '  Then just tell the AI your learning goal, e.g. "Rust async learning tutorial"'
