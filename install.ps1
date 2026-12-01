# Learning Tutorial Creator 安装程序（Windows PowerShell 5.1+）
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File .\install.ps1      # 交互式
#   .\install.ps1 [位置] [目录名] [模式]                          # 非交互式（模式 1=仅 SKILL，2=完整克隆）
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
    Write-Host "❌ $message" -ForegroundColor Red
    exit 1
}

Write-Host 'Learning Tutorial Creator 安装程序'
Write-Host '===================================='
Write-Host ''

# 0) git 检查
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Die '未找到 git。请先安装：https://git-scm.com/downloads'
}

# 1) 位置（父目录），展开开头的 ~
if ([string]::IsNullOrWhiteSpace($Location)) {
    $Location = Read-Host '安装位置（父目录，默认当前目录）'
}
if ([string]::IsNullOrWhiteSpace($Location)) { $Location = (Get-Location).Path }
if ($Location -eq '~') { $Location = $HOME }
if (-not (Test-Path -LiteralPath $Location -PathType Container)) {
    New-Item -ItemType Directory -Path $Location -Force | Out-Null
    Write-Host "（已创建目录：${Location}）"
}

# 2) 目录名
if ([string]::IsNullOrWhiteSpace($Name)) {
    $Name = Read-Host "本地目录名（默认 ${DefaultName}）"
}
if ([string]::IsNullOrWhiteSpace($Name)) { $Name = $DefaultName }
$Dest = Join-Path $Location $Name

# 3) 存在性检查：目录已存在且非空时中止（空目录允许）
if (Test-Path -LiteralPath $Dest) {
    $hasContent = (Get-ChildItem -LiteralPath $Dest -Force | Measure-Object).Count -gt 0
    if ($hasContent) {
        Die "目录已存在且非空：${Dest}（请换一个名称或位置后重试）"
    }
}

# 4) 安装模式：1 = 仅 SKILL（稀疏检出），2 = 完整克隆
if ([string]::IsNullOrWhiteSpace($Mode)) {
    $Mode = Read-Host '安装模式 [1/2，默认 1]（1=仅安装 SKILL，稀疏检出，推荐；2=完整克隆，含教程合集）'
}
if ([string]::IsNullOrWhiteSpace($Mode)) { $Mode = '1' }

Write-Host ''
switch ($Mode) {
    '2' {
        Write-Host "完整克隆到 $Dest ..."
        git clone --depth 1 $RepoUrl $Dest
        if ($LASTEXITCODE -ne 0) { Die '克隆失败（检查网络与权限）' }
        $ModeLabel = '完整克隆（含 awesome/ 教程合集）'
    }
    default {
        Write-Host "稀疏克隆到 $Dest ..."
        git clone --filter=blob:none --sparse $RepoUrl $Dest
        if ($LASTEXITCODE -ne 0) { Die '克隆失败（检查网络与权限）' }
        git -C $Dest sparse-checkout set --no-cone '/*' '!/awesome'
        if ($LASTEXITCODE -ne 0) { Die '稀疏检出设置失败' }
        $ModeLabel = '仅 SKILL（稀疏检出，不含 awesome/）'
    }
}

Write-Host ''
Write-Host '✅ 安装完成' -ForegroundColor Green
Write-Host "   位置：$Dest"
Write-Host "   模式：$ModeLabel"

# 5) Node 检查（进度管理脚本需要 Node.js ≥ 18）
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeMajor = [int]((node -p 'process.versions.node').Split('.')[0])
    if ($nodeMajor -lt 18) {
        Write-Host "⚠️  Node.js 版本过低（$(node -v)）：进度管理脚本需要 ≥ 18" -ForegroundColor Yellow
    }
}
else {
    Write-Host '⚠️  未检测到 Node.js：进度管理脚本需要 Node.js ≥ 18（https://nodejs.org）' -ForegroundColor Yellow
}

Write-Host ''
Write-Host '下一步：接入你的 AI 工具（详见仓库 README）'
Write-Host '  Qoder / Claude Code（需要符号链接权限；无权限时用 Junction）：'
Write-Host "    New-Item -ItemType Junction -Path .qoder/skills/learning-tutorial-creator -Target `"$Dest`""
Write-Host '  Cursor：把 adapters/cursor/learning-tutorial-creator.mdc 复制到 .cursor/rules/'
Write-Host '  之后对 AI 说一句你的学习目标即可，例如："Rust 异步学习教程"'
