#!/bin/sh
# Learning Tutorial Creator 安装程序（macOS / Linux）
#
# 用法：
#   sh install.sh                          # 交互式：询问位置、目录名与安装模式
#   sh install.sh [位置] [目录名] [模式]    # 非交互式：模式 1=仅 SKILL，2=完整克隆
#   curl -fsSL <raw-url>/install.sh | sh -s -- [位置] [目录名] [模式]
#
# 交互模式下，输入从 /dev/tty 读取（兼容 `curl | sh`）；无终端时自动采用默认值：
#   位置 = 当前目录，目录名 = learning-tutorial-creator-skill，模式 = 仅安装 SKILL
#
# 注意：macOS 的 sh 是 bash 3.2（POSIX 模式），非 ASCII 字符紧邻 `$var` 时会被
# 并入变量名导致 unbound variable，因此本脚本所有变量一律使用 ${var} 花括号形式。

set -u

REPO_URL="https://github.com/uains/learning-tutorial-creator-skill.git"
DEFAULT_NAME="learning-tutorial-creator-skill"

say() { printf '%s\n' "${*}"; }
die() { printf '❌ %s\n' "${*}"; exit 1; }

# ask <提示语> <默认值>：结果存入全局变量 REPLY
# 兼容两种执行方式：`sh install.sh`（stdin 空闲，直接读）与 `curl | sh`（stdin 是
# 脚本本身，read 会吃掉后续行，因此改从 /dev/tty 读取）。都没有时用默认值。
ask() {
  prompt="$1"
  default="$2"
  REPLY=""
  if [ -t 0 ]; then
    printf '%s' "${prompt}"
    IFS= read -r REPLY || REPLY=""
  elif [ -r /dev/tty ]; then
    printf '%s\n' "${prompt}"
    IFS= read -r REPLY 2>/dev/null < /dev/tty || REPLY=""
  fi
  [ -z "${REPLY}" ] && REPLY="${default}"
}

say "Learning Tutorial Creator 安装程序"
say "===================================="
say ""

# 0) git 检查
if ! command -v git >/dev/null 2>&1; then
  die "未找到 git。请先安装：https://git-scm.com/downloads"
fi

# 1) 位置（父目录），支持参数或交互输入；展开开头的 ~
if [ $# -ge 1 ] && [ -n "$1" ]; then
  loc="$1"
else
  ask "安装位置（父目录，默认当前目录）: " "."
  loc="${REPLY}"
fi
case "${loc}" in
  "~") loc="${HOME}" ;;
  "~/"*) loc="${HOME}/${loc#~/}" ;;
esac
if [ ! -d "${loc}" ]; then
  mkdir -p "${loc}" || die "无法创建目录：${loc}"
  say "（已创建目录：${loc}）"
fi

# 2) 目录名
if [ $# -ge 2 ] && [ -n "$2" ]; then
  name="$2"
else
  ask "本地目录名（默认 ${DEFAULT_NAME}）: " "${DEFAULT_NAME}"
  name="${REPLY}"
fi
dest="${loc}/${name}"

# 3) 存在性检查：目录已存在且非空时中止（空目录允许）
if [ -e "${dest}" ] && [ -n "$(ls -A "${dest}" 2>/dev/null)" ]; then
  die "目录已存在且非空：${dest}（请换一个名称或位置后重试）"
fi

# 4) 安装模式：1 = 仅 SKILL（稀疏检出），2 = 完整克隆
if [ $# -ge 3 ] && [ -n "$3" ]; then
  mode="$3"
else
  ask "安装模式 [1/2，默认 1]（1=仅安装 SKILL，稀疏检出，推荐；2=完整克隆，含教程合集）: " "1"
  mode="${REPLY}"
fi

say ""
case "${mode}" in
  2)
    say "完整克隆到 ${dest} ..."
    git clone --depth 1 "${REPO_URL}" "${dest}" || die "克隆失败（检查网络与权限）"
    mode_label="完整克隆（含 awesome/ 教程合集）"
    ;;
  *)
    mode=1
    mode_label="仅 SKILL（稀疏检出，不含 awesome/）"
    say "稀疏克隆到 ${dest} ..."
    git clone --filter=blob:none --sparse "${REPO_URL}" "${dest}" || die "克隆失败（检查网络与权限）"
    (cd "${dest}" && git sparse-checkout set --no-cone '/*' '!/awesome') || die "稀疏检出设置失败"
    ;;
esac

say ""
say "✅ 安装完成"
say "   位置：${dest}"
say "   模式：${mode_label}"

# 5) Node 检查（进度管理脚本需要 Node.js ≥ 18）
if command -v node >/dev/null 2>&1; then
  node_major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
  if [ "${node_major}" -lt 18 ] 2>/dev/null; then
    say "⚠️  Node.js 版本过低（$(node -v)）：进度管理脚本需要 ≥ 18"
  fi
else
  say "⚠️  未检测到 Node.js：进度管理脚本需要 Node.js ≥ 18（https://nodejs.org）"
fi

say ""
say "下一步：接入你的 AI 工具（详见仓库 README）"
say "  Qoder / Claude Code："
say "    mkdir -p .qoder/skills && ln -s \"${dest}\" .qoder/skills/learning-tutorial-creator"
say "  Cursor：把 adapters/cursor/learning-tutorial-creator.mdc 复制到 .cursor/rules/"
say "  之后对 AI 说一句你的学习目标即可，例如：\"Rust 异步学习教程\""
