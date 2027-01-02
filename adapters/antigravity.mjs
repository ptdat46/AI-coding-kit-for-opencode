import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  compileRulesBundle,
  createFsContext,
  listMarkdownFiles,
  listSubdirs,
  removeMarkedBlock,
  upsertMarkedBlock,
} from './common.mjs';

const ANTIGRAVITY_RULE_MAX_BYTES = 24000;

export function getDefaultAntigravityDir() {
  return path.join(os.homedir(), '.gemini', 'config');
}

function mergeAntigravityHooks({ hooksPath, hooksTemplatePath, dryRun, backupIfExists }) {
  const template = JSON.parse(fs.readFileSync(hooksTemplatePath, 'utf8'));
  let current = {};
  if (fs.existsSync(hooksPath)) {
    try {
      current = JSON.parse(fs.readFileSync(hooksPath, 'utf8'));
    } catch (err) {
      console.warn(`  Warning: Could not parse ${hooksPath} (${err.message}); skipped hook merge.`);
      return false;
    }
  }
  if (!current || typeof current !== 'object') current = {};
  for (const [name, config] of Object.entries(template)) {
    current[name] = config;
  }

  if (dryRun) {
    console.log(`  [dry-run] merge hooks -> ${hooksPath}`);
    return true;
  }
  backupIfExists(hooksPath);
  fs.mkdirSync(path.dirname(hooksPath), { recursive: true });
  fs.writeFileSync(hooksPath, `${JSON.stringify(current, null, 2)}\n`, 'utf8');
  return true;
}

export function installAntigravity({ kitRoot, targetDir, lang, dryRun, withHooks = false }) {
  const resolvedTarget = targetDir || getDefaultAntigravityDir();
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  const agentFiles = listMarkdownFiles(path.join(kitRoot, 'agents'));
  const commandFiles = listMarkdownFiles(path.join(kitRoot, 'commands'));
  const skillDirs = listSubdirs(path.join(kitRoot, 'skills'));

  console.log(`\n[antigravity] Installing into: ${resolvedTarget}`);

  const agentsMdPath = path.join(resolvedTarget, 'AGENTS.md');
  const existingAgentsMd = fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, 'utf8') : '';
  const compiled = compileRulesBundle(kitRoot, lang);
  const nextAgentsMd = upsertMarkedBlock(existingAgentsMd, compiled);
  const byteSize = Buffer.byteLength(nextAgentsMd, 'utf8');
  if (byteSize > ANTIGRAVITY_RULE_MAX_BYTES) {
    console.warn(
      `  Warning: ${agentsMdPath} is ${byteSize} bytes (exceeds Antigravity's ${ANTIGRAVITY_RULE_MAX_BYTES}-byte per-file rule limit).`
    );
  }
  ctx.writeTextFile(agentsMdPath, nextAgentsMd);

  for (const file of agentFiles) {
    ctx.copyItem(path.join(kitRoot, 'agents', file), path.join(resolvedTarget, 'agents', file));
  }

  for (const file of commandFiles) {
    ctx.copyItem(path.join(kitRoot, 'commands', file), path.join(resolvedTarget, 'workflows', file));
  }

  for (const dir of skillDirs) {
    ctx.copyItem(path.join(kitRoot, 'skills', dir), path.join(resolvedTarget, 'skills', dir));
  }

  ctx.copyGateScripts(resolvedTarget);

  const hooksTemplatePath = path.join(kitRoot, 'templates', 'hooks', 'antigravity-hooks.json');
  ctx.copyItem(hooksTemplatePath, path.join(resolvedTarget, 'ai-coding-kit-hooks.example.json'));

  let hooksMerged = false;
  if (withHooks) {
    hooksMerged = mergeAntigravityHooks({
      hooksPath: path.join(resolvedTarget, 'hooks.json'),
      hooksTemplatePath,
      dryRun,
      backupIfExists: ctx.backupIfExists,
    });
  }

  return {
    tool: 'antigravity',
    targetDir: resolvedTarget,
    agentsMdBytes: byteSize,
    counts: {
      agents: agentFiles.length,
      workflows: commandFiles.length,
      skills: skillDirs.length,
    },
    hooksMerged,
    ...ctx.getBackupInfo(),
  };
}

export function uninstallAntigravity({ kitRoot, targetDir, dryRun }) {
  const resolvedTarget = targetDir || getDefaultAntigravityDir();
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  console.log(`[antigravity] Uninstalling from: ${resolvedTarget}`);

  const agentsMdPath = path.join(resolvedTarget, 'AGENTS.md');
  if (fs.existsSync(agentsMdPath)) {
    const current = fs.readFileSync(agentsMdPath, 'utf8');
    const updated = removeMarkedBlock(current);
    if (updated !== current) {
      if (updated) ctx.writeTextFile(agentsMdPath, updated);
      else ctx.removeItem(agentsMdPath);
    }
  }

  for (const file of listMarkdownFiles(path.join(kitRoot, 'agents'))) {
    ctx.removeItem(path.join(resolvedTarget, 'agents', file));
  }
  for (const file of listMarkdownFiles(path.join(kitRoot, 'commands'))) {
    ctx.removeItem(path.join(resolvedTarget, 'workflows', file));
  }
  for (const dir of listSubdirs(path.join(kitRoot, 'skills'))) {
    ctx.removeItem(path.join(resolvedTarget, 'skills', dir));
  }
  ctx.removeGateScripts(resolvedTarget);
  ctx.removeItem(path.join(resolvedTarget, 'ai-coding-kit-hooks.example.json'));

  return { tool: 'antigravity', targetDir: resolvedTarget, ...ctx.getBackupInfo() };
}
