#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { matchesAllowedPath, normalizeWritePath } from './lib/path-match.mjs';

export function checkScope({ files, allowedPaths, ignorePatterns = ['.workspace/**'] }) {
  const checked = [];
  const violations = [];
  const seen = new Set();

  for (const rawFile of files) {
    const file = normalizeWritePath(rawFile);
    if (!file || seen.has(file)) continue;
    seen.add(file);
    if (ignorePatterns.length > 0 && matchesAllowedPath(file, ignorePatterns)) continue;
    checked.push(file);
    if (!matchesAllowedPath(file, allowedPaths)) {
      violations.push(file);
    }
  }

  return {
    ok: violations.length === 0,
    violations,
    checked,
  };
}

function getGitChangedFiles(cwd = process.cwd()) {
  const runGit = (args) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

  const unstaged = runGit(['diff', '--name-only']);
  const staged = runGit(['diff', '--cached', '--name-only']);
  const untracked = runGit(['ls-files', '--others', '--exclude-standard']);
  return [...new Set([...unstaged, ...staged, ...untracked])];
}

function splitList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseArgs(argv) {
  const opts = {
    allowed: [],
    files: null,
    ignore: ['.workspace/**'],
    tasksPath: null,
    taskId: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--allowed' && argv[i + 1]) {
      opts.allowed.push(...splitList(argv[++i]));
    } else if (arg.startsWith('--allowed=')) {
      opts.allowed.push(...splitList(arg.slice('--allowed='.length)));
    } else if (arg === '--files' && argv[i + 1]) {
      opts.files = [...(opts.files ?? []), ...splitList(argv[++i])];
    } else if (arg.startsWith('--files=')) {
      opts.files = [...(opts.files ?? []), ...splitList(arg.slice('--files='.length))];
    } else if (arg === '--ignore' && argv[i + 1]) {
      opts.ignore.push(...splitList(argv[++i]));
    } else if (arg.startsWith('--ignore=')) {
      opts.ignore.push(...splitList(arg.slice('--ignore='.length)));
    } else if (arg === '--tasks' && argv[i + 1]) {
      opts.tasksPath = path.resolve(argv[++i]);
    } else if (arg.startsWith('--tasks=')) {
      opts.tasksPath = path.resolve(arg.slice('--tasks='.length));
    } else if (arg === '--task' && argv[i + 1]) {
      opts.taskId = argv[++i].trim();
    } else if (arg.startsWith('--task=')) {
      opts.taskId = arg.slice('--task='.length).trim();
    } else if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return opts;
}

function loadAllowedFromTasks(tasksPath, taskId) {
  if (!fs.existsSync(tasksPath)) {
    throw new Error(`tasks file not found: ${tasksPath}`);
  }
  const data = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));
  const tasks = Array.isArray(data?.tasks) ? data.tasks : [];
  const task = tasks.find((entry) => entry?.id === taskId);
  if (!task) {
    throw new Error(`Task ${taskId} not found in ${tasksPath}`);
  }
  if (!Array.isArray(task.allowed_paths)) {
    throw new Error(`Task ${taskId} has no allowed_paths array`);
  }
  return task.allowed_paths;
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
    console.log(`Usage: node scripts/check-scope.mjs [options]

Options:
  --allowed <p1,p2>        Allowed paths/globs (repeatable or comma-separated)
  --tasks <tasks.json>     Path to tasks.json manifest
  --task <T-xx>            Task ID in tasks.json whose allowed_paths to enforce
  --files <f1,f2>          Explicit file list (defaults to git changed/staged/untracked)
  --ignore <glob>          Additional ignore glob (default ignores .workspace/**)
  -h, --help               Show this help message
`);
    return;
  }

  try {
    const allowedPaths = [...opts.allowed];
    if (opts.tasksPath || opts.taskId) {
      if (!opts.tasksPath || !opts.taskId) {
        throw new Error('Both --tasks and --task are required together.');
      }
      allowedPaths.push(...loadAllowedFromTasks(opts.tasksPath, opts.taskId));
    }

    if (allowedPaths.length === 0) {
      throw new Error('Provide --allowed <paths> or --tasks <file> --task <T-xx>.');
    }

    const files = opts.files ?? getGitChangedFiles();
    const result = checkScope({ files, allowedPaths, ignorePatterns: opts.ignore });

    if (!result.ok) {
      console.error('Scope violation detected! Files outside allowed_paths:');
      for (const file of result.violations) {
        console.error(`  - ${file}`);
      }
      process.exitCode = 1;
      return;
    }

    console.log(`Scope OK (${result.checked.length} file(s) checked against ${allowedPaths.length} allowed pattern(s)).`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
