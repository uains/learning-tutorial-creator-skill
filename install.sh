#!/bin/sh
# Learning Tutorial Creator installer (macOS / Linux)
#
# Usage:
#   sh install.sh                          # Interactive: asks for location, directory name and mode
#   sh install.sh [location] [name] [mode] # Non-interactive: mode 1=skill only, 2=full clone
#   curl -fsSL <raw-url>/install.sh | sh -s -- [location] [name] [mode]
#
# In interactive mode, input is read from /dev/tty (compatible with `curl | sh`).
# Without a terminal, defaults are used:
#   location = current directory, name = learning-tutorial-creator-skill, mode = skill only
#
# Note: on macOS, sh is bash 3.2 (POSIX mode). Non-ASCII characters adjacent to
# `$var` get absorbed into the variable name and trigger "unbound variable",
# so every variable in this script uses the braced ${var} form.

set -u

REPO_URL="https://github.com/uains/learning-tutorial-creator-skill.git"
DEFAULT_NAME="learning-tutorial-creator-skill"

say() { printf '%s\n' "${*}"; }
die() { printf 'ERROR: %s\n' "${*}"; exit 1; }

# ask <prompt> <default>: stores the answer in the global variable REPLY.
# Works with both `sh install.sh` (stdin free, read directly) and `curl | sh`
# (stdin carries the script, so read from /dev/tty instead). Falls back to the
# default when no terminal is available.
ask() {
  prompt="$1"
  default="$2"
  REPLY=""
  if [ -t 0 ]; then
    printf '%s' "${prompt}"
    IFS= read -r REPLY || REPLY=""
  elif [ -r /dev/tty ] 2>/dev/null; then
    printf '%s\n' "${prompt}"
    IFS= read -r REPLY 2>/dev/null < /dev/tty || REPLY=""
  fi
  [ -z "${REPLY}" ] && REPLY="${default}"
}

say "Learning Tutorial Creator installer"
say "===================================="
say ""

# 0) git check
if ! command -v git >/dev/null 2>&1; then
  die "git not found. Install it first: https://git-scm.com/downloads"
fi

# 1) Location (parent directory), from argument or interactive input; expands a leading ~
if [ $# -ge 1 ] && [ -n "$1" ]; then
  loc="$1"
else
  ask "Install location (parent directory, default: current directory): " "."
  loc="${REPLY}"
fi
case "${loc}" in
  "~") loc="${HOME}" ;;
  "~/"*) loc="${HOME}/${loc#~/}" ;;
esac
if [ ! -d "${loc}" ]; then
  mkdir -p "${loc}" || die "cannot create directory: ${loc}"
  say "(directory created: ${loc})"
fi

# 2) Directory name
if [ $# -ge 2 ] && [ -n "$2" ]; then
  name="$2"
else
  ask "Local directory name (default: ${DEFAULT_NAME}): " "${DEFAULT_NAME}"
  name="${REPLY}"
fi
dest="${loc}/${name}"

# 3) Existence check: abort when the target exists and is not empty (an empty dir is fine)
if [ -e "${dest}" ] && [ -n "$(ls -A "${dest}" 2>/dev/null)" ]; then
  die "directory already exists and is not empty: ${dest} (choose another name or location)"
fi

# 4) Install mode: 1 = skill only (sparse checkout), 2 = full clone
if [ $# -ge 3 ] && [ -n "$3" ]; then
  mode="$3"
else
  ask "Install mode [1/2, default 1] (1 = skill only, sparse checkout, recommended; 2 = full clone with tutorials): " "1"
  mode="${REPLY}"
fi

say ""
case "${mode}" in
  2)
    say "Full clone into ${dest} ..."
    git clone --depth 1 "${REPO_URL}" "${dest}" || die "clone failed (check network and permissions)"
    mode_label="full clone (includes the awesome/ tutorial collection)"
    ;;
  *)
    mode=1
    mode_label="skill only (sparse checkout, no awesome/)"
    say "Sparse clone into ${dest} ..."
    git clone --filter=blob:none --sparse "${REPO_URL}" "${dest}" || die "clone failed (check network and permissions)"
    (cd "${dest}" && git sparse-checkout set --no-cone '/*' '!/awesome') || die "failed to configure sparse checkout"
    ;;
esac

say ""
say "✅ Install complete"
say "   Location: ${dest}"
say "   Mode: ${mode_label}"

# 5) Node check (the progress script requires Node.js >= 18)
if command -v node >/dev/null 2>&1; then
  node_major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
  if [ "${node_major}" -lt 18 ] 2>/dev/null; then
    say "⚠️  Node.js is too old ($(node -v)): the progress script requires >= 18"
  fi
else
  say "⚠️  Node.js not found: the progress script requires Node.js >= 18 (https://nodejs.org)"
fi

say ""
say "Next: connect your AI tool (see the repository README)"
say "  Qoder / Claude Code:"
say "    mkdir -p .qoder/skills && ln -s \"${dest}\" .qoder/skills/learning-tutorial-creator"
say "  Cursor: copy adapters/cursor/learning-tutorial-creator.mdc into .cursor/rules/"
say "  Then just tell the AI your learning goal, e.g. \"Rust async learning tutorial\""
