import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  createFsContext,
  listMarkdownFiles,
  listSubdirs,
  renderLanguageRule,
} from './common.mjs';

export function getDefaultOpencodeDir() {
  const configBase = process.env.XDG_CONFIG_HOME
    ? path.resolve(process.env.XDG_CONFIG_HOME)
    : path.join(os.homedir(), '.config');
  return path.join(configBase, 'opencode');
}

function stripJsonComments(raw) {
  let out = '';
  let inString = false;
  let escape = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        out += ch;
      }
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === '\\') {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
    } else if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
    } else {
      out += ch;
    }
  }

  return out.replace(/,\s*([}\]])/g, '$1');
}

function mergeMcpIntoConfig({ configPath, mcpServers, dryRun, backupIfExists }) {
  const names = Object.keys(mcpServers || {});
  if (names.length === 0) return [];

  if (dryRun) {
    console.log(`  [dry-run] merge mcp.servers (${names.join(', ')}) -> ${configPath}`);
    return names;
  }

  let parsed;
  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    parsed = JSON.parse(stripJsonComments(raw));
  } catch (err) {
    console.warn(
      `Warning: Could not parse ${configPath} to add MCP servers (${err.message}). Please add them manually under "mcp.servers".`
    );
    return [];
  }

  if (!parsed || typeof parsed !== 'object') parsed = {};
  if (!parsed.mcp || typeof parsed.mcp !== 'object') parsed.mcp = {};
  if (!parsed.mcp.servers || typeof parsed.mcp.servers !== 'object') {
    parsed.mcp.servers = {};
  }

  for (const [name, cfg] of Object.entries(mcpServers)) {
    parsed.mcp.servers[name] = cfg;
  }

  backupIfExists(configPath);
  fs.writeFileSync(configPath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
  return names;
}

export function installOpencode({ kitRoot, targetDir, lang, forceConfig, dryRun, mcpServers }) {
  const resolvedTarget = targetDir || getDefaultOpencodeDir();
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  const agentFiles = listMarkdownFiles(path.join(kitRoot, 'agents'));
  const commandFiles = listMarkdownFiles(path.join(kitRoot, 'commands'));
  const ruleFiles = listMarkdownFiles(path.join(kitRoot, 'rules'));
  const skillDirs = listSubdirs(path.join(kitRoot, 'skills'));

  console.log(`\n[opencode] Installing into: ${resolvedTarget}`);

  ctx.copyItem(path.join(kitRoot, 'AGENTS.md'), path.join(resolvedTarget, 'AGENTS.md'));

  for (const file of ruleFiles) {
    const dstPath = path.join(resolvedTarget, 'rules', file);
    if (file === 'language.md') {
      ctx.writeTextFile(dstPath, renderLanguageRule(lang));
    } else {
      ctx.copyItem(path.join(kitRoot, 'rules', file), dstPath);
    }
  }

  for (const file of agentFiles) {
    ctx.copyItem(path.join(kitRoot, 'agents', file), path.join(resolvedTarget, 'agents', file));
  }

  for (const file of commandFiles) {
    ctx.copyItem(path.join(kitRoot, 'commands', file), path.join(resolvedTarget, 'commands', file));
  }

  for (const dir of skillDirs) {
    ctx.copyItem(path.join(kitRoot, 'skills', dir), path.join(resolvedTarget, 'skills', dir));
  }

  ctx.copyGateScripts(resolvedTarget);

  const jsoncPath = path.join(resolvedTarget, 'opencode.jsonc');
  const jsonPath = path.join(resolvedTarget, 'opencode.json');
  const hasConfig = fs.existsSync(jsoncPath) || fs.existsSync(jsonPath);
  let activeConfigPath = fs.existsSync(jsonPath) ? jsonPath : jsoncPath;

  if (!hasConfig || forceConfig) {
    ctx.copyItem(path.join(kitRoot, 'opencode.jsonc'), jsoncPath);
    activeConfigPath = jsoncPath;
  } else {
    console.log(`  Kept existing OpenCode config (${activeConfigPath}).`);
    console.log('  Tip: ensure "instructions": ["~/.config/opencode/rules/*.md"] is included, or pass --force-config.');
  }

  const configuredMcps = mergeMcpIntoConfig({
    configPath: activeConfigPath,
    mcpServers,
    dryRun,
    backupIfExists: ctx.backupIfExists,
  });

  return {
    tool: 'opencode',
    targetDir: resolvedTarget,
    counts: {
      rules: ruleFiles.length,
      agents: agentFiles.length,
      commands: commandFiles.length,
      skills: skillDirs.length,
    },
    configuredMcps,
    activeConfigPath,
    ...ctx.getBackupInfo(),
  };
}

export function uninstallOpencode({ kitRoot, targetDir, dryRun }) {
  const resolvedTarget = targetDir || getDefaultOpencodeDir();
  const ctx = createFsContext({ kitRoot, targetDir: resolvedTarget, dryRun });

  console.log(`[opencode] Uninstalling from: ${resolvedTarget}`);
  for (const file of listMarkdownFiles(path.join(kitRoot, 'agents'))) {
    ctx.removeItem(path.join(resolvedTarget, 'agents', file));
  }
  for (const file of listMarkdownFiles(path.join(kitRoot, 'commands'))) {
    ctx.removeItem(path.join(resolvedTarget, 'commands', file));
  }
  for (const file of listMarkdownFiles(path.join(kitRoot, 'rules'))) {
    ctx.removeItem(path.join(resolvedTarget, 'rules', file));
  }
  for (const dir of listSubdirs(path.join(kitRoot, 'skills'))) {
    ctx.removeItem(path.join(resolvedTarget, 'skills', dir));
  }
  ctx.removeGateScripts(resolvedTarget);

  console.log('  (AGENTS.md and opencode.jsonc were preserved.)');
  return { tool: 'opencode', targetDir: resolvedTarget, ...ctx.getBackupInfo() };
}
