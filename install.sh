#!/usr/bin/env bash
set -euo pipefail

# AI-coding-kit-for-opencode installer for Linux/macOS (VPS-friendly)
# Installs agents, commands, skills, AGENTS.md, and opencode.jsonc into ~/.config/opencode

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
BACKUP_DIR="$TARGET_DIR/backups/$(date +%Y%m%d-%H%M%S)"
MODE="copy"
FORCE_CONFIG=false

usage() {
  cat <<EOF
Usage: bash install.sh [--symlink] [--force-config]

Options:
  --symlink       Symlink agents/, commands/, skills/, AGENTS.md instead of copying
                  (handy when developing the kit directly on a VPS)
  --force-config  Overwrite existing opencode.jsonc (a backup is always created first)
  -h, --help      Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --symlink) MODE="symlink"; shift ;;
    --force-config) FORCE_CONFIG=true; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
done

mkdir -p "$TARGET_DIR" "$TARGET_DIR/agents" "$TARGET_DIR/commands" "$TARGET_DIR/rules" "$TARGET_DIR/skills"

backup_if_exists() {
  local path="$1"
  if [[ -e "$path" || -L "$path" ]]; then
    mkdir -p "$BACKUP_DIR"
    cp -a "$path" "$BACKUP_DIR/"
  fi
}

install_item() {
  local src="$1"
  local dst="$2"
  backup_if_exists "$dst"
  rm -rf "$dst"
  if [[ "$MODE" == "symlink" ]]; then
    ln -s "$src" "$dst"
  else
    cp -a "$src" "$dst"
  fi
}

echo "Installing AI-coding-kit-for-opencode into: $TARGET_DIR (mode: $MODE)"

# 1. Global AGENTS.md
install_item "$SCRIPT_DIR/AGENTS.md" "$TARGET_DIR/AGENTS.md"

# 2. Global Rules (always-loaded via opencode.jsonc instructions)
for file in "$SCRIPT_DIR"/rules/*.md; do
  name="$(basename "$file")"
  install_item "$file" "$TARGET_DIR/rules/$name"
done

# 3. Agents (8 core roles)
for file in "$SCRIPT_DIR"/agents/*.md; do
  name="$(basename "$file")"
  install_item "$file" "$TARGET_DIR/agents/$name"
done

# 3. Slash Commands (10 commands)
for file in "$SCRIPT_DIR"/commands/*.md; do
  name="$(basename "$file")"
  install_item "$file" "$TARGET_DIR/commands/$name"
done

# 4. Skills (delivery-templates)
for dir in "$SCRIPT_DIR"/skills/*; do
  [[ -d "$dir" ]] || continue
  name="$(basename "$dir")"
  install_item "$dir" "$TARGET_DIR/skills/$name"
done

# 5. Global opencode.jsonc (preserve existing config unless --force-config)
if [[ ! -f "$TARGET_DIR/opencode.jsonc" && ! -f "$TARGET_DIR/opencode.json" ]]; then
  cp "$SCRIPT_DIR/opencode.jsonc" "$TARGET_DIR/opencode.jsonc"
  echo "Created $TARGET_DIR/opencode.jsonc"
elif [[ "$FORCE_CONFIG" == true ]]; then
  backup_if_exists "$TARGET_DIR/opencode.jsonc"
  cp "$SCRIPT_DIR/opencode.jsonc" "$TARGET_DIR/opencode.jsonc"
  echo "Replaced $TARGET_DIR/opencode.jsonc (backup in $BACKUP_DIR)"
else
  echo "Kept existing opencode.json(c). Reference template: $SCRIPT_DIR/opencode.jsonc"
fi

echo ""
echo "Done! Verify installation with:"
echo "  opencode debug agents"
echo "  opencode reload"
