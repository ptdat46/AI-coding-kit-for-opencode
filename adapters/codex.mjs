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

export function getDefaultCodexDir() {
  return path.join(os.homedir(), '.codex');
}

function getSkillsDir(targetDir, usingCustomTarget) {
  return usingCustomTarget
    ? path.join(targetDir, 'skills')
    : path.join(os.homedir(), '.agents', 'skills');
}

export function installCodex({ kitRoot, targetDir, lang, dryRun }) {
  const usingCustomTarget = Boolean(targetDir);
  const resolvedTarget = targetDir || getDefaultCodexDir();
  const skillsDir = getSkillsDir(resolvedTarget, usingCustomTarget);
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  const agentFiles = listMarkdownFiles(path.join(kitRoot, 'agents'));
  const commandFiles = listMarkdownFiles(path.join(kitRoot, 'commands'));
  const skillDirs = listSubdirs(path.join(kitRoot, 'skills'));

  console.log(`\n[codex] Installing into: ${resolvedTarget} (skills: ${skillsDir})`);

  const agentsMdPath = path.join(resolvedTarget, 'AGENTS.md');
  const existingAgentsMd = fs.existsSync(agentsMdPath) ? fs.readFileSync(agentsMdPath, 'utf8') : '';
  const compiled = compileRulesBundle(kitRoot, lang);
  ctx.writeTextFile(agentsMdPath, upsertMarkedBlock(existingAgentsMd, compiled));

  for (const file of agentFiles) {
    ctx.copyItem(path.join(kitRoot, 'agents', file), path.join(resolvedTarget, 'agents', file));
  }

  for (const file of commandFiles) {
    ctx.copyItem(path.join(kitRoot, 'commands', file), path.join(resolvedTarget, 'prompts', file));
  }

  for (const dir of skillDirs) {
    ctx.copyItem(path.join(kitRoot, 'skills', dir), path.join(skillsDir, dir));
  }

  ctx.copyGateScripts(resolvedTarget);

  return {
    tool: 'codex',
    targetDir: resolvedTarget,
    skillsDir,
    counts: {
      agents: agentFiles.length,
      prompts: commandFiles.length,
      skills: skillDirs.length,
    },
    ...ctx.getBackupInfo(),
  };
}

export function uninstallCodex({ kitRoot, targetDir, dryRun }) {
  const usingCustomTarget = Boolean(targetDir);
  const resolvedTarget = targetDir || getDefaultCodexDir();
  const skillsDir = getSkillsDir(resolvedTarget, usingCustomTarget);
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  console.log(`[codex] Uninstalling from: ${resolvedTarget}`);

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
    ctx.removeItem(path.join(resolvedTarget, 'prompts', file));
  }
  for (const dir of listSubdirs(path.join(kitRoot, 'skills'))) {
    ctx.removeItem(path.join(skillsDir, dir));
  }
  ctx.removeGateScripts(resolvedTarget);

  return { tool: 'codex', targetDir: resolvedTarget, ...ctx.getBackupInfo() };
}
