#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fast = process.argv.includes('--fast');

function collectFiles(dirName, matcher) {
  const rootDir = path.join(ROOT, dirName);
  if (!fs.existsSync(rootDir)) return [];
  const results = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && matcher(entry.name)) results.push(full);
    }
  };
  walk(rootDir);
  return results.sort();
}

function runStep(label, args) {
  const start = Date.now();
  process.stdout.write(`> ${label} ... `);
  const res = spawnSync(process.execPath, args, {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const ms = Date.now() - start;
  if (res.status !== 0) {
    console.log(`FAIL (${ms}ms)`);
    if (res.stdout) process.stdout.write(res.stdout);
    if (res.stderr) process.stderr.write(res.stderr);
    process.exit(res.status || 1);
  }
  console.log(`PASS (${ms}ms)`);
}

const mjsFiles = [
  ...collectFiles('bin', (n) => n.endsWith('.mjs')),
  ...collectFiles('scripts', (n) => n.endsWith('.mjs')),
  ...collectFiles('adapters', (n) => n.endsWith('.mjs')),
];

for (const file of mjsFiles) {
  runStep(`syntax ${path.relative(ROOT, file).replaceAll(path.sep, '/')}`, ['--check', file]);
}

const testFiles = [
  ...collectFiles('scripts', (n) => n.endsWith('.test.mjs')),
  ...collectFiles('adapters', (n) => n.endsWith('.test.mjs')),
];

if (testFiles.length > 0) {
  runStep(`unit tests (${testFiles.length} file(s))`, ['--test', ...testFiles]);
}

if (!fast) {
  runStep('delivery contracts validator', ['scripts/validate-delivery-contracts.mjs']);
  runStep('anti-cheating gate', ['scripts/check-anti-cheating.mjs', '--dir', 'scripts', '--dir', 'adapters', '--dir', 'bin']);
  if (fs.existsSync(path.join(ROOT, 'adapters', 'opencode.mjs'))) {
    runStep('installer dry-run (all tools)', ['bin/install.mjs', '--tools', 'all', '--lang', 'vi', '--yes', '--dry-run']);
  }
}

console.log(fast ? 'verify:fast PASSED' : 'verify PASSED');
