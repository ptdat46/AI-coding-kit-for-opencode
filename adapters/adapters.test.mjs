import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const installerPath = fileURLToPath(new URL('../bin/install.mjs', import.meta.url));

function runInstaller(args) {
  return spawnSync(process.execPath, [installerPath, ...args], { encoding: 'utf8' });
}

test('installs all 4 tools cleanly, respects Antigravity 24KB limit, preserves user files on install and uninstall', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-kit-adapters-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const claudeDir = path.join(tmp, 'claude');
  const codexDir = path.join(tmp, 'codex');
  fs.mkdirSync(claudeDir, { recursive: true });
  fs.mkdirSync(codexDir, { recursive: true });
  fs.writeFileSync(path.join(claudeDir, 'CLAUDE.md'), '# My Custom Claude Notes\nKeep this line.\n');
  fs.writeFileSync(path.join(codexDir, 'AGENTS.md'), '# My Custom Codex Notes\nKeep this too.\n');

  const installRes = runInstaller(['--tools', 'all', '--lang', 'vi', '--yes', '--with-hooks', '--target', tmp]);
  assert.equal(installRes.status, 0, installRes.stderr || installRes.stdout);

  // OpenCode
  assert.ok(fs.existsSync(path.join(tmp, 'opencode', 'AGENTS.md')));
  assert.ok(fs.existsSync(path.join(tmp, 'opencode', 'opencode.jsonc')));
  assert.ok(fs.existsSync(path.join(tmp, 'opencode', 'rules', 'language.md')));
  assert.ok(fs.existsSync(path.join(tmp, 'opencode', 'scripts', 'check-scope.mjs')));

  // Claude Code
  const claudeMd = fs.readFileSync(path.join(claudeDir, 'CLAUDE.md'), 'utf8');
  assert.match(claudeMd, /My Custom Claude Notes/);
  assert.match(claudeMd, /AI-CODING-KIT:START/);
  assert.ok(fs.existsSync(path.join(claudeDir, 'agents', 'code-reviewer.md')));
  assert.ok(fs.existsSync(path.join(claudeDir, 'commands', 'init-project.md')));
  assert.ok(fs.existsSync(path.join(claudeDir, 'skills', 'tdd-workflow', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(claudeDir, 'settings.json')));

  // Codex
  const codexMd = fs.readFileSync(path.join(codexDir, 'AGENTS.md'), 'utf8');
  assert.match(codexMd, /My Custom Codex Notes/);
  assert.match(codexMd, /AI-CODING-KIT:START/);
  assert.ok(fs.existsSync(path.join(codexDir, 'prompts', 'init-project.md')));
  assert.ok(fs.existsSync(path.join(codexDir, 'skills', 'code-review-gate', 'SKILL.md')));

  // Antigravity
  const agyMdPath = path.join(tmp, 'antigravity', 'AGENTS.md');
  assert.ok(fs.existsSync(agyMdPath));
  const agyBytes = fs.statSync(agyMdPath).size;
  assert.ok(agyBytes < 24000, `Antigravity AGENTS.md must be < 24000 bytes, got ${agyBytes}`);
  assert.ok(fs.existsSync(path.join(tmp, 'antigravity', 'workflows', 'init-project.md')));
  assert.ok(fs.existsSync(path.join(tmp, 'antigravity', 'skills', 'tdd-workflow', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(tmp, 'antigravity', 'hooks.json')));

  // Uninstall all 4
  const uninstallRes = runInstaller(['--tools', 'all', '--uninstall', '--yes', '--target', tmp]);
  assert.equal(uninstallRes.status, 0, uninstallRes.stderr || uninstallRes.stdout);

  // User content preserved, kit blocks & files removed
  const claudeMdAfter = fs.readFileSync(path.join(claudeDir, 'CLAUDE.md'), 'utf8');
  assert.match(claudeMdAfter, /My Custom Claude Notes/);
  assert.doesNotMatch(claudeMdAfter, /AI-CODING-KIT:START/);
  assert.ok(!fs.existsSync(path.join(claudeDir, 'agents', 'code-reviewer.md')));

  const codexMdAfter = fs.readFileSync(path.join(codexDir, 'AGENTS.md'), 'utf8');
  assert.match(codexMdAfter, /My Custom Codex Notes/);
  assert.doesNotMatch(codexMdAfter, /AI-CODING-KIT:START/);
  assert.ok(!fs.existsSync(path.join(codexDir, 'prompts', 'init-project.md')));

  assert.ok(!fs.existsSync(path.join(tmp, 'antigravity', 'workflows', 'init-project.md')));
  assert.ok(!fs.existsSync(path.join(tmp, 'opencode', 'scripts', 'check-scope.mjs')));
});

test('dry-run does not create files on disk', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-kit-dryrun-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const target = path.join(tmp, 'out');

  const res = runInstaller(['--tools', 'all', '--lang', 'en', '--yes', '--dry-run', '--target', target]);
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.ok(!fs.existsSync(target));
});
