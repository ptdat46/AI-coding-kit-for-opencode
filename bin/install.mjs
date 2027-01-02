#!/usr/bin/env node
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';
import { LANGUAGES, normalizeLang } from '../adapters/common.mjs';
import { installOpencode, uninstallOpencode } from '../adapters/opencode.mjs';
import { installClaudeCode, uninstallClaudeCode } from '../adapters/claude-code.mjs';
import { installCodex, uninstallCodex } from '../adapters/codex.mjs';
import { installAntigravity, uninstallAntigravity } from '../adapters/antigravity.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KIT_ROOT = path.resolve(__dirname, '..');

const ALL_TOOLS = ['opencode', 'claude', 'codex', 'antigravity'];
const TOOL_ALIASES = {
  opencode: 'opencode',
  oc: 'opencode',
  claude: 'claude',
  'claude-code': 'claude',
  claudecode: 'claude',
  codex: 'codex',
  antigravity: 'antigravity',
  agy: 'antigravity',
};

function parseTools(raw) {
  const tokens = raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return null;
  if (tokens.includes('all')) return [...ALL_TOOLS];
  const resolved = [];
  for (const token of tokens) {
    const canonical = TOOL_ALIASES[token];
    if (!canonical) {
      throw new Error(`Unsupported tool: ${token}. Supported: opencode, claude, codex, antigravity, all`);
    }
    if (!resolved.includes(canonical)) resolved.push(canonical);
  }
  return resolved;
}

const args = process.argv.slice(2);
const options = {
  tools: null,
  forceConfig: false,
  withHooks: false,
  dryRun: false,
  uninstall: false,
  targetDir: null,
  lang: null,
  nonInteractive: false,
  firecrawlKey: null,
  apifyToken: null,
  enableScrapling: false,
  skipMcp: false,
  help: false,
};

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--force-config') {
    options.forceConfig = true;
  } else if (arg === '--with-hooks') {
    options.withHooks = true;
  } else if (arg === '--dry-run') {
    options.dryRun = true;
  } else if (arg === '--uninstall') {
    options.uninstall = true;
  } else if (arg === '--yes' || arg === '-y' || arg === "--non-interactive") {
    options.nonInteractive = true;
  } else if (arg === '--skip-mcp') {
    options.skipMcp = true;
  } else if (arg === '--scrapling') {
    options.enableScrapling = true;
  } else if (arg === '--tools' && args[i + 1]) {
    try {
      options.tools = parseTools(args[++i]);
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
  } else if (arg.startsWith('--tools=')) {
    try {
      options.tools = parseTools(arg.slice('--tools='.length));
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
  } else if (arg === '--firecrawl-key' && args[i + 1]) {
    options.firecrawlKey = args[++i].trim();
  } else if (arg.startsWith('--firecrawl-key=')) {
    options.firecrawlKey = arg.slice('--firecrawl-key='.length).trim();
  } else if (arg === '--apify-token' && args[i + 1]) {
    options.apifyToken = args[++i].trim();
  } else if (arg.startsWith('--apify-token=')) {
    options.apifyToken = arg.slice('--apify-token='.length).trim();
  } else if (arg === '--lang' && args[i + 1]) {
    const parsed = normalizeLang(args[++i]);
    if (!parsed) {
      console.error(`Unsupported language: ${args[i]}. Supported: vi, en`);
      process.exit(1);
    }
    options.lang = parsed;
  } else if (arg.startsWith('--lang=')) {
    const raw = arg.slice('--lang='.length);
    const parsed = normalizeLang(raw);
    if (!parsed) {
      console.error(`Unsupported language: ${raw}. Supported: vi, en`);
      process.exit(1);
    }
    options.lang = parsed;
  } else if (arg === '--target' && args[i + 1]) {
    options.targetDir = path.resolve(args[++i]);
  } else if (arg.startsWith('--target=')) {
    options.targetDir = path.resolve(arg.slice('--target='.length));
  } else if (arg === '-h' || arg === '--help') {
    options.help = true;
  } else {
    console.error(`Unknown option: ${arg}`);
    process.exit(1);
  }
}

if (options.help) {
  console.log(`AI-coding-kit multi-tool installer (OpenCode, Claude Code, Codex, Antigravity)

Usage:
  npx github:ptdat46/AI-coding-kit-for-opencode [options]

Options:
  --tools <list>         Target tools: opencode, claude, codex, antigravity, all (comma-separated; default: opencode)
  --lang <vi|en>         Set working/Q&A language (vi = Tiếng Việt, en = English)
  --yes, -y              Skip interactive prompts (uses flags or defaults)
  --with-hooks           Merge guardrail hooks into Claude settings.json / Antigravity hooks.json
  --firecrawl-key <key>  Configure Firecrawl MCP server in OpenCode config (optional)
  --apify-token <token>  Configure Apify MCP server in OpenCode config (optional)
  --scrapling            Configure local free Scrapling MCP server (requires scrapling)
  --skip-mcp             Skip interactive scraper/MCP setup prompts
  --force-config         Overwrite existing opencode.jsonc (backup is always created first)
  --dry-run              Preview actions without modifying any files
  --uninstall            Remove kit files from the selected tool(s)
  --target <dir>         Install into a custom directory (single tool: <dir>; multiple: <dir>/<tool>)
  -h, --help             Show this help message
`);
  process.exit(0);
}

async function promptTools() {
  if (options.tools) return options.tools;
  if (options.nonInteractive || !input.isTTY || !output.isTTY) {
    return ['opencode'];
  }

  const rl = readline.createInterface({ input, output });
  try {
    console.log('\nSelect target AI tool(s) / Chọn công cụ AI cần cài:');
    console.log('  1) OpenCode [default]');
    console.log('  2) Claude Code');
    console.log('  3) Codex');
    console.log('  4) Antigravity');
    console.log('  5) All (OpenCode + Claude Code + Codex + Antigravity)');
    const answer = (await rl.question('Select [1-5 or comma list] (default: 1): ')).trim().toLowerCase();
    if (!answer || answer === '1') return ['opencode'];
    if (answer === '2') return ['claude'];
    if (answer === '3') return ['codex'];
    if (answer === '4') return ['antigravity'];
    if (answer === '5' || answer === 'all') return [...ALL_TOOLS];
    return parseTools(answer);
  } catch {
    console.log('Unrecognized choice, defaulting to opencode.');
    return ['opencode'];
  } finally {
    rl.close();
  }
}

async function promptLanguage() {
  if (options.lang) return options.lang;
  if (options.nonInteractive || !input.isTTY || !output.isTTY) {
    return 'vi';
  }

  const rl = readline.createInterface({ input, output });
  try {
    console.log('\nChoose working & Q&A language / Chọn ngôn ngữ làm việc & Q&A:');
    console.log('  1) Tiếng Việt (vi) [default]');
    console.log('  2) English (en)');
    const answer = await rl.question('Select [1/2] (default: 1): ');
    const trimmed = answer.trim();
    if (!trimmed) return 'vi';
    const parsed = normalizeLang(trimmed);
    if (parsed) return parsed;
    console.log('Unrecognized choice, defaulting to Tiếng Việt (vi).');
    return 'vi';
  } finally {
    rl.close();
  }
}

async function promptResearchConnectors(langCode) {
  const result = {
    firecrawlKey: options.firecrawlKey || null,
    apifyToken: options.apifyToken || null,
    enableScrapling: options.enableScrapling,
  };

  if (options.skipMcp || options.nonInteractive || !input.isTTY || !output.isTTY) {
    return result;
  }

  const isVi = langCode === 'vi';
  const rl = readline.createInterface({ input, output });
  try {
    console.log(
      isVi
        ? '\n[Tùy chọn] Cấu hình Web/Social Scraper MCP cho lệnh /research (OpenCode):'
        : '\n[Optional] Configure Web/Social Scraper MCPs for /research (OpenCode):'
    );
    console.log(
      isVi
        ? '  (Nhấn Enter để bỏ qua — tự động fallback sang công cụ miễn phí.)'
        : '  (Press Enter to skip — automatically falls back to free tools.)'
    );

    if (!result.firecrawlKey) {
      const fc = (
        await rl.question(
          isVi
            ? '  - Firecrawl API key (để trống để bỏ qua): '
            : '  - Firecrawl API key (leave blank to skip): '
        )
      ).trim();
      if (fc) result.firecrawlKey = fc;
    }

    if (!result.apifyToken) {
      const apify = (
        await rl.question(
          isVi
            ? '  - Apify API token (để trống để bỏ qua): '
            : '  - Apify API token (leave blank to skip): '
        )
      ).trim();
      if (apify) result.apifyToken = apify;
    }

    if (!result.enableScrapling) {
      const sc = (
        await rl.question(
          isVi
            ? "  - Bật Scrapling MCP local miễn phí? (cần pip install 'scrapling[ai]') [y/N]: "
            : "  - Enable free local Scrapling MCP? (requires pip install 'scrapling[ai]') [y/N]: "
        )
      )
        .trim()
        .toLowerCase();
      if (sc === 'y' || sc === 'yes') result.enableScrapling = true;
    }

    return result;
  } finally {
    rl.close();
  }
}

function buildSelectedMcpServers(connectors) {
  const servers = {};
  if (connectors.firecrawlKey) {
    servers.firecrawl = {
      type: 'local',
      command: ['npx', '-y', 'firecrawl-mcp'],
      environment: {
        FIRECRAWL_API_KEY: connectors.firecrawlKey,
      },
    };
  }
  if (connectors.apifyToken) {
    servers.apify = {
      type: 'remote',
      url: 'https://mcp.apify.com',
      oauth: false,
      headers: {
        Authorization: `Bearer ${connectors.apifyToken}`,
      },
    };
  }
  if (connectors.enableScrapling) {
    servers.scrapling = {
      type: 'local',
      command: ['scrapling', 'mcp'],
    };
  }
  return servers;
}

function resolveToolTarget(tool, selectedTools) {
  if (!options.targetDir) return null;
  return selectedTools.length === 1 ? options.targetDir : path.join(options.targetDir, tool);
}

const ADAPTERS = {
  opencode: { install: installOpencode, uninstall: uninstallOpencode },
  claude: { install: installClaudeCode, uninstall: uninstallClaudeCode },
  codex: { install: installCodex, uninstall: uninstallCodex },
  antigravity: { install: installAntigravity, uninstall: uninstallAntigravity },
};

const selectedTools = await promptTools();

if (options.uninstall) {
  console.log(`Uninstalling AI-coding-kit from tool(s): ${selectedTools.join(', ')}`);
  if (options.dryRun) console.log('Mode: DRY RUN (no files will be modified)\n');
  for (const tool of selectedTools) {
    const res = ADAPTERS[tool].uninstall({
      kitRoot: KIT_ROOT,
      targetDir: resolveToolTarget(tool, selectedTools),
      dryRun: options.dryRun,
    });
    if (res.backupCreated) {
      console.log(`  Backup saved at: ${res.backupDir}`);
    }
  }
  console.log('\nUninstall complete.');
  process.exit(0);
}

const selectedLang = await promptLanguage();
const langInfo = LANGUAGES[selectedLang];
const selectedConnectors = selectedTools.includes('opencode')
  ? await promptResearchConnectors(selectedLang)
  : { firecrawlKey: null, apifyToken: null, enableScrapling: false };
const mcpServers = buildSelectedMcpServers(selectedConnectors);

console.log(`\nInstalling AI-coding-kit for: ${selectedTools.join(', ')}`);
console.log(`Working language: ${langInfo.short}`);
if (options.dryRun) {
  console.log('Mode: DRY RUN (no files will be modified)\n');
}

const results = [];
for (const tool of selectedTools) {
  results.push(
    ADAPTERS[tool].install({
      kitRoot: KIT_ROOT,
      targetDir: resolveToolTarget(tool, selectedTools),
      lang: selectedLang,
      forceConfig: options.forceConfig,
      withHooks: options.withHooks,
      dryRun: options.dryRun,
      mcpServers,
    })
  );
}

console.log('\nSummary:');
for (const res of results) {
  const details = Object.entries(res.counts)
    .map(([k, v]) => `${v} ${k}`)
    .join(', ');
  console.log(`  - ${res.tool}: ${res.targetDir} (${details})`);
  if (res.backupCreated) {
    console.log(`    backup: ${res.backupDir}`);
  }
  if (res.hooksMerged) {
    console.log('    hooks: merged');
  }
}

console.log('\nNext steps:');
if (selectedTools.includes('opencode')) {
  console.log('  - OpenCode: run `opencode debug agents`');
}
console.log('  - In any project, run `/init-project` to scaffold 3-context AGENTS.md + mechanical guardrails');
