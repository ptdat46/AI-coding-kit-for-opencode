#!/usr/bin/env bash
set -euo pipefail

# AI-coding-kit-for-opencode installer for Linux/macOS (VPS-friendly)
# Installs agents, commands, rules, skills, AGENTS.md, and opencode.jsonc into ~/.config/opencode

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
BACKUP_DIR="$TARGET_DIR/backups/$(date +%Y%m%d-%H%M%S)"
MODE="copy"
FORCE_CONFIG=false
LANG_CHOICE=""
NON_INTERACTIVE=false

usage() {
  cat <<EOF
Usage: bash install.sh [--lang vi|en] [--yes] [--symlink] [--force-config]

Options:
  --lang <vi|en>  Set working/Q&A language (vi = Tiếng Việt, en = English)
  --yes, -y       Skip interactive prompts (uses --lang or default: vi)
  --symlink       Symlink agents/, commands/, skills/, AGENTS.md instead of copying
                  (handy when developing the kit directly on a VPS)
  --force-config  Overwrite existing opencode.jsonc (a backup is always created first)
  -h, --help      Show this help message
EOF
}

normalize_lang() {
  case "$(echo "$1" | tr '[:upper:]' '[:lower:]')" in
    vi|vn|vietnamese|tieng-viet|1) echo "vi" ;;
    en|eng|english|2) echo "en" ;;
    *) return 1 ;;
  esac
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --symlink) MODE="symlink"; shift ;;
    --force-config) FORCE_CONFIG=true; shift ;;
    --yes|-y|--non-interactive) NON_INTERACTIVE=true; shift ;;
    --lang)
      [[ $# -ge 2 ]] || { echo "Missing value for --lang" >&2; exit 1; }
      LANG_CHOICE="$(normalize_lang "$2")" || { echo "Unsupported language: $2 (supported: vi, en)" >&2; exit 1; }
      shift 2
      ;;
    --lang=*)
      raw="${1#--lang=}"
      LANG_CHOICE="$(normalize_lang "$raw")" || { echo "Unsupported language: $raw (supported: vi, en)" >&2; exit 1; }
      shift
      ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
done

if [[ -z "$LANG_CHOICE" ]]; then
  if [[ "$NON_INTERACTIVE" == true || ! -t 0 ]]; then
    LANG_CHOICE="vi"
  else
    echo ""
    echo "Choose working & Q&A language / Chọn ngôn ngữ làm việc & Q&A:"
    echo "  1) Tiếng Việt (vi) [default]"
    echo "  2) English (en)"
    read -r -p "Select [1/2] (default: 1): " answer
    if [[ -z "${answer:-}" ]]; then
      LANG_CHOICE="vi"
    elif LANG_CHOICE="$(normalize_lang "$answer")"; then
      :
    else
      echo "Unrecognized choice, defaulting to Tiếng Việt (vi)."
      LANG_CHOICE="vi"
    fi
  fi
fi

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

write_language_rule() {
  local dst="$1"
  local lang="$2"
  backup_if_exists "$dst"
  rm -rf "$dst"
  if [[ "$lang" == "vi" ]]; then
    cat > "$dst" <<'EOF'
# Rule: Communication & Working Language

- **Working language**: Tiếng Việt (`vi`) — *configure via `npx github:ptdat46/AI-coding-kit-for-opencode --lang <vi|en>` or edit this file directly*.
- **All user-facing communication MUST be in Tiếng Việt**: Q&A / discovery questions, Approval Gate summaries, explanations, status updates, review findings, error explanations, and `handoff.md` notes.
- **Technical precision**: Keep code identifiers, file paths, CLI commands, API routes, JSON keys, and standard engineering terms (`AuthN/AuthZ`, `migration`, `endpoint`, `PR`, `AC`, `CI/CD`) in their original form—do not awkwardly translate code or technical terms.
- **Artifacts**: Write human-facing sections of `spec.md`, `ui-spec.md`, `plan.md`, `handoff.md`, and `DESIGN.md` prose in Tiếng Việt while keeping schema keys, acceptance criteria tags (`AC-01`), and code snippets standard.
- **Per-project override**: If a project's root `AGENTS.md` specifies a `Working Language`, follow the project-level setting for that repo.
EOF
  else
    cat > "$dst" <<'EOF'
# Rule: Communication & Working Language

- **Working language**: English (`en`) — *configure via `npx github:ptdat46/AI-coding-kit-for-opencode --lang <vi|en>` or edit this file directly*.
- **All user-facing communication MUST be in English**: Q&A / discovery questions, Approval Gate summaries, explanations, status updates, review findings, error explanations, and `handoff.md` notes.
- **Technical precision**: Keep code identifiers, file paths, CLI commands, API routes, JSON keys, and standard engineering terms exact and consistent.
- **Artifacts**: Write human-facing sections of `spec.md`, `ui-spec.md`, `plan.md`, `handoff.md`, and `DESIGN.md` prose in English.
- **Per-project override**: If a project's root `AGENTS.md` specifies a `Working Language`, follow the project-level setting for that repo.
EOF
  fi
}

echo "Installing AI-coding-kit-for-opencode into: $TARGET_DIR (mode: $MODE, lang: $LANG_CHOICE)"

# 1. Global AGENTS.md
install_item "$SCRIPT_DIR/AGENTS.md" "$TARGET_DIR/AGENTS.md"

# 2. Global Rules (always-loaded via opencode.jsonc instructions)
for file in "$SCRIPT_DIR"/rules/*.md; do
  name="$(basename "$file")"
  if [[ "$name" == "language.md" ]]; then
    write_language_rule "$TARGET_DIR/rules/$name" "$LANG_CHOICE"
  else
    install_item "$file" "$TARGET_DIR/rules/$name"
  fi
done

# 3. Agents (8 core roles)
for file in "$SCRIPT_DIR"/agents/*.md; do
  name="$(basename "$file")"
  install_item "$file" "$TARGET_DIR/agents/$name"
done

# 4. Slash Commands (10 commands)
for file in "$SCRIPT_DIR"/commands/*.md; do
  name="$(basename "$file")"
  install_item "$file" "$TARGET_DIR/commands/$name"
done

# 5. Skills (loaded on-demand)
for dir in "$SCRIPT_DIR"/skills/*; do
  [[ -d "$dir" ]] || continue
  name="$(basename "$dir")"
  install_item "$dir" "$TARGET_DIR/skills/$name"
done

# 6. Global opencode.jsonc (preserve existing config unless --force-config)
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
echo "Done! (Working language: $LANG_CHOICE)"
echo "Verify installation with:"
echo "  opencode debug agents"
echo "  opencode reload"
