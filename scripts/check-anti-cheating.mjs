#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { matchesAllowedPath, normalizeWritePath } from './lib/path-match.mjs';

const TEST_FILE_RE = /(?:^|\/)(?:__tests__\/.*|.*\.(?:test|spec)\.[^/]+|.*_test\.[^/]+|test_[^/]+\.[^/]+)$/;

const RULES = [
  {
    id: 'no-test-skip',
    testOnly: true,
    pattern: /(?:\b(?:describe|it|test)\.(?:skip|only)\s*\(|\b(?:xit|xdescribe)\s*\(|@pytest\.mark\.skip\b|\bunittest\.skip\b)/,
  },
  {
    id: 'no-typecheck-bypass',
    testOnly: false,
    pattern: /(?:\B@ts-ignore\b|\B@ts-nocheck\b|#\s*type:\s*ignore(?!\s*\[))/,
  },
  {
    id: 'no-lint-bypass',
    testOnly: false,
    pattern: /(?:eslint-disable(?:-next-line|-line)?\s*(?:\*\/|$)|#\s*noqa\s*(?:$|[#;]))/,
  },
  {
    id: 'no-git-no-verify',
    testOnly: false,
    pattern: /(?:^|\s)--no-verify(?:\s|$|['"`])/,
  },
  {
    id: 'no-hardcoded-secret',
    testOnly: false,
    pattern: /(?:sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|apify_api_[A-Za-z0-9]{20,})/,
  },
];

const DEFAULT_EXCLUDES = ['.git/**', 'node_modules/**', 'fixtures/**', '*.md'];

export function scanContent(filePath, content) {
  const normalized = normalizeWritePath(filePath);
  const isTestFile = TEST_FILE_RE.test(normalized);
  const lines = content.split(/\r?\n/);
  const findings = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.includes('anti-cheat-allow:')) continue;
    for (const rule of RULES) {
      if (rule.testOnly && !isTestFile) continue;
      if (rule.pattern.test(line)) {
        findings.push({
          file: normalized,
          line: i + 1,
          rule: rule.id,
          snippet: line.trim().slice(0, 120),
        });
      }
    }
  }

  return findings;
}

export function scanFiles(files, cwd = process.cwd()) {
  const findings = [];
  for (const file of files) {
    const absPath = path.resolve(cwd, file);
    if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) continue;
    const raw = fs.readFileSync(absPath);
    if (raw.includes(0)) continue;
    findings.push(...scanContent(file, raw.toString('utf8')));
  }
  return {
    ok: findings.length === 0,
    findings,
  };
}

function walkDir(dirPath, rootDir, excludes, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    const rel = normalizeWritePath(path.relative(rootDir, full));
    if (excludes.length > 0 && matchesAllowedPath(rel, excludes)) continue;
    if (entry.isDirectory()) {
      walkDir(full, rootDir, excludes, out);
    } else if (entry.isFile()) {
      out.push(rel);
    }
  }
  return out;
}

function getStagedFiles(cwd = process.cwd()) {
  return execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseArgs(argv) {
  const opts = {
    files: [],
    dirs: [],
    staged: false,
    excludes: [...DEFAULT_EXCLUDES],
    includeDocs: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--files' && argv[i + 1]) {
      opts.files.push(...splitList(argv[++i]));
    } else if (arg.startsWith('--files=')) {
      opts.files.push(...splitList(arg.slice('--files='.length)));
    } else if (arg === '--dir' && argv[i + 1]) {
      opts.dirs.push(argv[++i]);
    } else if (arg.startsWith('--dir=')) {
      opts.dirs.push(arg.slice('--dir='.length));
    } else if (arg === '--exclude' && argv[i + 1]) {
      opts.excludes.push(...splitList(argv[++i]));
    } else if (arg.startsWith('--exclude=')) {
      opts.excludes.push(...splitList(arg.slice('--exclude='.length)));
    } else if (arg === '--staged') {
      opts.staged = true;
    } else if (arg === '--include-docs') {
      opts.includeDocs = true;
    } else if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (opts.includeDocs) {
    opts.excludes = opts.excludes.filter((p) => p !== '*.md');
  }

  return opts;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    console.log(`Usage: node scripts/check-anti-cheating.mjs [options]

Options:
  --files <f1,f2>     Specific files to scan
  --dir <dir>         Directory to scan recursively (repeatable)
  --staged            Scan git staged files
  --exclude <glob>    Additional exclude pattern
  --include-docs      Include *.md files in scan
  -h, --help          Show this help message
`);
    return;
  }

  const cwd = process.cwd();
  const targets = new Set();

  for (const file of opts.files) {
    const rel = normalizeWritePath(file);
    if (!matchesAllowedPath(rel, opts.excludes)) targets.add(rel);
  }
  if (opts.staged) {
    for (const file of getStagedFiles(cwd)) {
      const rel = normalizeWritePath(file);
      if (!matchesAllowedPath(rel, opts.excludes)) targets.add(rel);
    }
  }
  for (const dir of opts.dirs) {
    for (const file of walkDir(path.resolve(cwd, dir), cwd, opts.excludes)) {
      targets.add(file);
    }
  }
  if (opts.files.length === 0 && opts.dirs.length === 0 && !opts.staged) {
    for (const file of walkDir(cwd, cwd, opts.excludes)) {
      targets.add(file);
    }
  }

  const fileList = [...targets];
  const result = scanFiles(fileList, cwd);

  if (!result.ok) {
    console.error('Anti-cheating gate failed:');
    for (const f of result.findings) {
      console.error(`  ${f.file}:${f.line} [${f.rule}] ${f.snippet}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(`Anti-cheating OK (${fileList.length} file(s) scanned).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
