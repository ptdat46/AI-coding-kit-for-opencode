import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  compileRulesBundle,
  createFsContext,
  listMarkdownFiles,
  listSubdirs,
  parseFrontmatter,
  removeMarkedBlock,
  upsertMarkedBlock,
} from './common.mjs';

export function getDefaultClaudeDir() {
  return path.join(os.homedir(), '.claude');
}

function toClaudeAgentMarkdown(fileName, rawContent) {
  const name = fileName.replace(/\.md$/, '');
  const { data, body } = parseFrontmatter(rawContent);
  const description = (data.description || `AI-coding-kit ${name} subagent`).replace(/\r?\n/g, ' ').trim();
  return `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n\n${body.trimStart()}`;
}

function toClaudeCommandMarkdown(rawContent) {
  const { data, body } = parseFrontmatter(rawContent);
  const lines = ['---'];
  if (data.description) {
    lines.push(`description: ${JSON.stringify(data.description)}`);
  }
  lines.push('---');
  return data.description ? `${lines.join('\n')}\n\n${body.trimStart()}` : body.trimStart();
}

function mergeClaudeHooks({ settingsPath, hooksTemplatePath, dryRun, backupIfExists }) {
  const template = JSON.parse(fs.readFileSync(hooksTemplatePath, 'utf8'));
  let current = {};
  if (fs.existsSync(settingsPath)) {
    try {
      current = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    } catch (err) {
      console.warn(`  Warning: Could not parse ${settingsPath} (${err.message}); skipped hook merge.`);
      return false;
    }
  }
  if (!current || typeof current !== 'object') current = {};
  if (!current.hooks || typeof current.hooks !== 'object') current.hooks = {};

  for (const [eventName, entries] of Object.entries(template.hooks || {})) {
    const existing = Array.isArray(current.hooks[eventName]) ? current.hooks[eventName] : [];
    const existingSerialized = new Set(existing.map((item) => JSON.stringify(item)));
    for (const entry of entries) {
      const key = JSON.stringify(entry);
      if (!existingSerialized.has(key)) existing.push(entry);
    }
    current.hooks[eventName] = existing;
  }

  if (dryRun) {
    console.log(`  [dry-run] merge hooks -> ${settingsPath}`);
    return true;
  }
  backupIfExists(settingsPath);
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, `${JSON.stringify(current, null, 2)}\n`, 'utf8');
  return true;
}

export function installClaudeCode({ kitRoot, targetDir, lang, dryRun, withHooks = false }) {
  const resolvedTarget = targetDir || getDefaultClaudeDir();
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  const agentFiles = listMarkdownFiles(path.join(kitRoot, 'agents'));
  const commandFiles = listMarkdownFiles(path.join(kitRoot, 'commands'));
  const skillDirs = listSubdirs(path.join(kitRoot, 'skills'));

  console.log(`\n[claude] Installing into: ${resolvedTarget}`);

  const claudeMdPath = path.join(resolvedTarget, 'CLAUDE.md');
  const existingClaudeMd = fs.existsSync(claudeMdPath) ? fs.readFileSync(claudeMdPath, 'utf8') : '';
  const compiled = compileRulesBundle(kitRoot, lang);
  ctx.writeTextFile(claudeMdPath, upsertMarkedBlock(existingClaudeMd, compiled));

  for (const file of agentFiles) {
    const raw = fs.readFileSync(path.join(kitRoot, 'agents', file), 'utf8');
    ctx.writeTextFile(path.join(resolvedTarget, 'agents', file), toClaudeAgentMarkdown(file, raw));
  }

  for (const file of commandFiles) {
    const raw = fs.readFileSync(path.join(kitRoot, 'commands', file), 'utf8');
    ctx.writeTextFile(path.join(resolvedTarget, 'commands', file), toClaudeCommandMarkdown(raw));
  }

  for (const dir of skillDirs) {
    ctx.copyItem(path.join(kitRoot, 'skills', dir), path.join(resolvedTarget, 'skills', dir));
  }

  ctx.copyGateScripts(resolvedTarget);

  const hooksTemplatePath = path.join(kitRoot, 'templates', 'hooks', 'claude-settings-hooks.json');
  ctx.copyItem(hooksTemplatePath, path.join(resolvedTarget, 'ai-coding-kit-hooks.example.json'));

  let hooksMerged = false;
  if (withHooks) {
    hooksMerged = mergeClaudeHooks({
      settingsPath: path.join(resolvedTarget, 'settings.json'),
      hooksTemplatePath,
      dryRun,
      backupIfExists: ctx.backupIfExists,
    });
  }

  return {
    tool: 'claude',
    targetDir: resolvedTarget,
    counts: {
      agents: agentFiles.length,
      commands: commandFiles.length,
      skills: skillDirs.length,
    },
    hooksMerged,
    ...ctx.getBackupInfo(),
  };
}

export function uninstallClaudeCode({ kitRoot, targetDir, dryRun }) {
  const resolvedTarget = targetDir || getDefaultClaudeDir();
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  console.log(`[claude] Uninstalling from: ${resolvedTarget}`);

  const claudeMdPath = path.join(resolvedTarget, 'CLAUDE.md');
  if (fs.existsSync(claudeMdPath)) {
    const current = fs.readFileSync(claudeMdPath, 'utf8');
    const updated = removeMarkedBlock(current);
    if (updated !== current) {
      if (updated) ctx.writeTextFile(claudeMdPath, updated);
      else ctx.removeItem(claudeMdPath);
    }
  }

  for (const file of listMarkdownFiles(path.join(kitRoot, 'agents'))) {
    ctx.removeItem(path.join(resolvedTarget, 'agents', file));
  }
  for (const file of listMarkdownFiles(path.join(kitRoot, 'commands'))) {
    ctx.removeItem(path.join(resolvedTarget, 'commands', file));
  }
  for (const dir of listSubdirs(path.join(kitRoot, 'skills'))) {
    ctx.removeItem(path.join(resolvedTarget, 'skills', dir));
  }
  ctx.removeGateScripts(resolvedTarget);
  ctx.removeItem(path.join(resolvedTarget, 'ai-coding-kit-hooks.example.json'));

  return { tool: 'claude', targetDir: resolvedTarget, ...ctx.getBackupInfo() };
}
