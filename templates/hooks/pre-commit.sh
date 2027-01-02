#!/bin/sh
set -eu

# AI-coding-kit pre-commit guardrail template.
# Copy to .git/hooks/pre-commit (or invoke via husky/lefthook) and chmod +x.

if [ -f "scripts/check-anti-cheating.mjs" ]; then
  node scripts/check-anti-cheating.mjs --staged
fi

if [ -f "package.json" ]; then
  if node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts['verify:fast'] ? 0 : 1)"; then
    npm run verify:fast
  elif node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.check ? 0 : 1)"; then
    npm run check
  fi
fi
