#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KIT_ROOT = path.resolve(__dirname, "..");

const LANGUAGES = {
  vi: {
    code: "vi",
    label: "Tiếng Việt",
    short: "Tiếng Việt (Vietnamese)",
  },
  en: {
    code: "en",
    label: "English",
    short: "English",
  },
};

function normalizeLang(val) {
  if (!val) return null;
  const v = val.trim().toLowerCase();
  if (v === "vi" || v === "vn" || v === "vietnamese" || v === "tieng-viet" || v === "1") {
    return "vi";
  }
  if (v === "en" || v === "eng" || v === "english" || v === "2") {
    return "en";
  }
  return null;
}

const args = process.argv.slice(2);
const options = {
  forceConfig: false,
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
  if (arg === "--force-config") {
    options.forceConfig = true;
  } else if (arg === "--dry-run") {
    options.dryRun = true;
  } else if (arg === "--uninstall") {
    options.uninstall = true;
  } else if (arg === "--yes" || arg === "-y" || arg === "--non-interactive") {
    options.nonInteractive = true;
  } else if (arg === "--skip-mcp") {
    options.skipMcp = true;
  } else if (arg === "--scrapling") {
    options.enableScrapling = true;
  } else if (arg === "--firecrawl-key" && args[i + 1]) {
    options.firecrawlKey = args[++i].trim();
  } else if (arg.startsWith("--firecrawl-key=")) {
    options.firecrawlKey = arg.slice("--firecrawl-key=".length).trim();
  } else if (arg === "--apify-token" && args[i + 1]) {
    options.apifyToken = args[++i].trim();
  } else if (arg.startsWith("--apify-token=")) {
    options.apifyToken = arg.slice("--apify-token=".length).trim();
  } else if (arg === "--lang" && args[i + 1]) {
    const parsed = normalizeLang(args[++i]);
    if (!parsed) {
      console.error(`Unsupported language: ${args[i]}. Supported: vi, en`);
      process.exit(1);
    }
    options.lang = parsed;
  } else if (arg.startsWith("--lang=")) {
    const raw = arg.slice("--lang=".length);
    const parsed = normalizeLang(raw);
    if (!parsed) {
      console.error(`Unsupported language: ${raw}. Supported: vi, en`);
      process.exit(1);
    }
    options.lang = parsed;
  } else if (arg === "--target" && args[i + 1]) {
    options.targetDir = path.resolve(args[++i]);
  } else if (arg === "-h" || arg === "--help") {
    options.help = true;
  } else {
    console.error(`Unknown option: ${arg}`);
    process.exit(1);
  }
}

if (options.help) {
  console.log(`AI-coding-kit-for-opencode installer

Usage:
  npx github:ptdat46/AI-coding-kit-for-opencode [options]

Options:
  --lang <vi|en>         Set working/Q&A language (vi = Tiếng Việt, en = English)
  --yes, -y              Skip interactive prompts (uses flags or defaults)
  --firecrawl-key <key>  Configure Firecrawl MCP server in OpenCode config (optional)
  --apify-token <token>  Configure Apify MCP server in OpenCode config (optional)
  --scrapling            Configure local free Scrapling MCP server (requires scrapling)
  --skip-mcp             Skip interactive scraper/MCP setup prompts
  --force-config         Overwrite existing opencode.jsonc (backup is always created first)
  --dry-run              Preview actions without modifying any files
  --uninstall            Remove kit agents, commands, rules, skills, and templates from OpenCode config
  --target <dir>         Install into a custom directory (default: ~/.config/opencode)
  -h, --help             Show this help message
`);
  process.exit(0);
}

const configBase = process.env.XDG_CONFIG_HOME
  ? path.resolve(process.env.XDG_CONFIG_HOME)
  : path.join(os.homedir(), ".config");
const TARGET_DIR = options.targetDir || path.join(configBase, "opencode");

const timestamp = new Date()
  .toISOString()
  .replace(/[:.]/g, "-")
  .replace("T", "_")
  .slice(0, 19);
const BACKUP_DIR = path.join(TARGET_DIR, "backups", timestamp);

let backupCreated = false;

function backupIfExists(dstPath) {
  if (!fs.existsSync(dstPath)) return;
  const rel = path.relative(TARGET_DIR, dstPath);
  const backupTarget = path.join(BACKUP_DIR, rel);
  if (options.dryRun) {
    console.log(`  [dry-run] backup: ${dstPath} -> ${backupTarget}`);
    return;
  }
  fs.mkdirSync(path.dirname(backupTarget), { recursive: true });
  fs.cpSync(dstPath, backupTarget, { recursive: true });
  backupCreated = true;
}

function copyItem(srcPath, dstPath) {
  backupIfExists(dstPath);
  if (options.dryRun) {
    console.log(`  [dry-run] install: ${path.relative(KIT_ROOT, srcPath)} -> ${dstPath}`);
    return;
  }
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  fs.rmSync(dstPath, { recursive: true, force: true });
  fs.cpSync(srcPath, dstPath, { recursive: true });
}

function writeTextFile(dstPath, content) {
  backupIfExists(dstPath);
  if (options.dryRun) {
    console.log(`  [dry-run] write: ${dstPath}`);
    return;
  }
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  fs.writeFileSync(dstPath, content, "utf8");
}

function removeItem(dstPath) {
  if (!fs.existsSync(dstPath)) return;
  backupIfExists(dstPath);
  if (options.dryRun) {
    console.log(`  [dry-run] remove: ${dstPath}`);
    return;
  }
  fs.rmSync(dstPath, { recursive: true, force: true });
}

function listMarkdownFiles(dirPath) {
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name);
}

function listSubdirs(dirPath) {
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function renderLanguageRule(langCode) {
  if (langCode === "vi") {
    return `# Rule: Communication & Working Language

- **Working language**: Tiếng Việt (\`vi\`) — *configure via \`npx github:ptdat46/AI-coding-kit-for-opencode --lang <vi|en>\` or edit this file directly*.
- **All user-facing communication MUST be in Tiếng Việt**: Q&A / discovery questions, Approval Gate summaries, explanations, status updates, review findings, error explanations, and \`handoff.md\` notes.
- **Technical precision**: Keep code identifiers, file paths, CLI commands, API routes, JSON keys, and standard engineering terms (\`AuthN/AuthZ\`, \`migration\`, \`endpoint\`, \`PR\`, \`AC\`, \`CI/CD\`) in their original form—do not awkwardly translate code or technical terms.
- **Artifacts**: Write human-facing sections of \`spec.md\`, \`ui-spec.md\`, \`plan.md\`, \`handoff.md\`, and \`DESIGN.md\` prose in Tiếng Việt while keeping schema keys, acceptance criteria tags (\`AC-01\`), and code snippets standard.
- **Per-project override**: If a project's root \`AGENTS.md\` specifies a \`Working Language\`, follow the project-level setting for that repo.
`;
  }
  return `# Rule: Communication & Working Language

- **Working language**: English (\`en\`) — *configure via \`npx github:ptdat46/AI-coding-kit-for-opencode --lang <vi|en>\` or edit this file directly*.
- **All user-facing communication MUST be in English**: Q&A / discovery questions, Approval Gate summaries, explanations, status updates, review findings, error explanations, and \`handoff.md\` notes.
- **Technical precision**: Keep code identifiers, file paths, CLI commands, API routes, JSON keys, and standard engineering terms exact and consistent.
- **Artifacts**: Write human-facing sections of \`spec.md\`, \`ui-spec.md\`, \`plan.md\`, \`handoff.md\`, and \`DESIGN.md\` prose in English.
- **Per-project override**: If a project's root \`AGENTS.md\` specifies a \`Working Language\`, follow the project-level setting for that repo.
`;
}

async function promptLanguage() {
  if (options.lang) return options.lang;
  if (options.nonInteractive || !input.isTTY || !output.isTTY) {
    return "vi";
  }

  const rl = readline.createInterface({ input, output });
  try {
    console.log("\nChoose working & Q&A language / Chọn ngôn ngữ làm việc & Q&A:");
    console.log("  1) Tiếng Việt (vi) [default]");
    console.log("  2) English (en)");
    const answer = await rl.question("Select [1/2] (default: 1): ");
    const trimmed = answer.trim();
    if (!trimmed) return "vi";
    const parsed = normalizeLang(trimmed);
    if (parsed) return parsed;
    console.log("Unrecognized choice, defaulting to Tiếng Việt (vi).");
    return "vi";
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

  const isVi = langCode === "vi";
  const rl = readline.createInterface({ input, output });
  try {
    console.log(
      isVi
        ? "\n[Tùy chọn] Cấu hình Web/Social Scraper MCP cho lệnh /research:"
        : "\n[Optional] Configure Web/Social Scraper MCPs for /research:"
    );
    console.log(
      isVi
        ? "  (Nhấn Enter để bỏ qua — nếu không có API key, /research sẽ tự động fallback sang công cụ miễn phí.)"
        : "  (Press Enter to skip — without API keys, /research automatically falls back to free tools.)"
    );

    if (!result.firecrawlKey) {
      const fc = (
        await rl.question(
          isVi
            ? "  - Firecrawl API key (web/báo chí/crawl sạch, để trống để bỏ qua): "
            : "  - Firecrawl API key (clean web/news crawl, leave blank to skip): "
        )
      ).trim();
      if (fc) result.firecrawlKey = fc;
    }

    if (!result.apifyToken) {
      const apify = (
        await rl.question(
          isVi
            ? "  - Apify API token (Shopee/Facebook/Threads/TikTok, để trống để bỏ qua): "
            : "  - Apify API token (Shopee/Facebook/Threads/TikTok, leave blank to skip): "
        )
      ).trim();
      if (apify) result.apifyToken = apify;
    }

    if (!result.enableScrapling) {
      const sc = (
        await rl.question(
          isVi
            ? "  - Bật Scrapling MCP local miễn phí? (cần đã cài pip install 'scrapling[ai]') [y/N]: "
            : "  - Enable free local Scrapling MCP? (requires pip install 'scrapling[ai]') [y/N]: "
        )
      )
        .trim()
        .toLowerCase();
      if (sc === "y" || sc === "yes") result.enableScrapling = true;
    }

    return result;
  } finally {
    rl.close();
  }
}

function stripJsonComments(raw) {
  let out = "";
  let inString = false;
  let escape = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inLineComment) {
      if (ch === "\n") {
        inLineComment = false;
        out += ch;
      }
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === "/" && next === "/") {
      inLineComment = true;
      i++;
    } else if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
    } else {
      out += ch;
    }
  }

  return out.replace(/,\s*([}\]])/g, "$1");
}

function buildSelectedMcpServers(connectors) {
  const servers = {};
  if (connectors.firecrawlKey) {
    servers.firecrawl = {
      type: "local",
      command: ["npx", "-y", "firecrawl-mcp"],
      environment: {
        FIRECRAWL_API_KEY: connectors.firecrawlKey,
      },
    };
  }
  if (connectors.apifyToken) {
    servers.apify = {
      type: "remote",
      url: "https://mcp.apify.com",
      oauth: false,
      headers: {
        Authorization: `Bearer ${connectors.apifyToken}`,
      },
    };
  }
  if (connectors.enableScrapling) {
    servers.scrapling = {
      type: "local",
      command: ["scrapling", "mcp"],
    };
  }
  return servers;
}

function mergeMcpIntoConfig(configPath, mcpServers) {
  const names = Object.keys(mcpServers);
  if (names.length === 0) return [];

  if (options.dryRun) {
    console.log(`  [dry-run] merge mcp.servers (${names.join(", ")}) -> ${configPath}`);
    return names;
  }

  let parsed;
  try {
    const raw = fs.readFileSync(configPath, "utf8");
    parsed = JSON.parse(stripJsonComments(raw));
  } catch (err) {
    console.warn(
      `Warning: Could not parse ${configPath} to add MCP servers (${err.message}). Please add them manually under "mcp.servers".`
    );
    return [];
  }

  if (!parsed || typeof parsed !== "object") parsed = {};
  if (!parsed.mcp || typeof parsed.mcp !== "object") parsed.mcp = {};
  if (!parsed.mcp.servers || typeof parsed.mcp.servers !== "object") {
    parsed.mcp.servers = {};
  }

  for (const [name, cfg] of Object.entries(mcpServers)) {
    parsed.mcp.servers[name] = cfg;
  }

  backupIfExists(configPath);
  fs.writeFileSync(configPath, JSON.stringify(parsed, null, 2) + "\n", "utf8");
  return names;
}

const agentFiles = listMarkdownFiles(path.join(KIT_ROOT, "agents"));
const commandFiles = listMarkdownFiles(path.join(KIT_ROOT, "commands"));
const ruleFiles = listMarkdownFiles(path.join(KIT_ROOT, "rules"));
const skillDirs = listSubdirs(path.join(KIT_ROOT, "skills"));

if (options.uninstall) {
  console.log(`Uninstalling AI-coding-kit-for-opencode from: ${TARGET_DIR}`);
  for (const file of agentFiles) {
    removeItem(path.join(TARGET_DIR, "agents", file));
  }
  for (const file of commandFiles) {
    removeItem(path.join(TARGET_DIR, "commands", file));
  }
  for (const file of ruleFiles) {
    removeItem(path.join(TARGET_DIR, "rules", file));
  }
  for (const dir of skillDirs) {
    removeItem(path.join(TARGET_DIR, "skills", dir));
  }
  console.log("Uninstall complete. (AGENTS.md and opencode.jsonc were preserved.)");
  if (backupCreated) {
    console.log(`Backup saved at: ${BACKUP_DIR}`);
  }
  process.exit(0);
}

const selectedLang = await promptLanguage();
const langInfo = LANGUAGES[selectedLang];
const selectedConnectors = await promptResearchConnectors(selectedLang);
const selectedMcpServers = buildSelectedMcpServers(selectedConnectors);

console.log(`\nInstalling AI-coding-kit-for-opencode into: ${TARGET_DIR}`);
console.log(`Working language: ${langInfo.short}`);
if (options.dryRun) {
  console.log("Mode: DRY RUN (no files will be modified)\n");
}

// 1. Global AGENTS.md
copyItem(path.join(KIT_ROOT, "AGENTS.md"), path.join(TARGET_DIR, "AGENTS.md"));

// 2. Global Rules (always-loaded via opencode.jsonc instructions)
for (const file of ruleFiles) {
  const dstPath = path.join(TARGET_DIR, "rules", file);
  if (file === "language.md") {
    writeTextFile(dstPath, renderLanguageRule(selectedLang));
  } else {
    copyItem(path.join(KIT_ROOT, "rules", file), dstPath);
  }
}

// 3. Agents
for (const file of agentFiles) {
  copyItem(
    path.join(KIT_ROOT, "agents", file),
    path.join(TARGET_DIR, "agents", file)
  );
}

// 4. Slash Commands
for (const file of commandFiles) {
  copyItem(
    path.join(KIT_ROOT, "commands", file),
    path.join(TARGET_DIR, "commands", file)
  );
}

// 5. Skills (loaded on-demand)
for (const dir of skillDirs) {
  copyItem(
    path.join(KIT_ROOT, "skills", dir),
    path.join(TARGET_DIR, "skills", dir)
  );
}

// 6. Global opencode.jsonc / opencode.json
const jsoncPath = path.join(TARGET_DIR, "opencode.jsonc");
const jsonPath = path.join(TARGET_DIR, "opencode.json");
const hasConfig = fs.existsSync(jsoncPath) || fs.existsSync(jsonPath);
let activeConfigPath = fs.existsSync(jsonPath) ? jsonPath : jsoncPath;

if (!hasConfig || options.forceConfig) {
  copyItem(path.join(KIT_ROOT, "opencode.jsonc"), jsoncPath);
  activeConfigPath = jsoncPath;
} else {
  console.log(`Kept existing OpenCode config (${activeConfigPath}).`);
  console.log(
    '  Tip: ensure "instructions": ["~/.config/opencode/rules/*.md"] is included, or pass --force-config.'
  );
}

const configuredMcps = mergeMcpIntoConfig(activeConfigPath, selectedMcpServers);

console.log("\nInstalled:");
console.log(`  - AGENTS.md`);
console.log(`  - Working language: ${langInfo.short} (rules/language.md)`);
console.log(`  - ${ruleFiles.length} rules (${ruleFiles.join(", ")})`);
console.log(`  - ${agentFiles.length} agents (${agentFiles.map((f) => f.replace(/\.md$/, "")).join(", ")})`);
console.log(`  - ${commandFiles.length} commands (${commandFiles.map((f) => "/" + f.replace(/\.md$/, "")).join(", ")})`);
console.log(`  - ${skillDirs.length} skills (${skillDirs.join(", ")})`);
if (configuredMcps.length > 0) {
  console.log(`  - Research MCPs: ${configuredMcps.join(", ")} (saved in ${activeConfigPath})`);
} else {
  console.log(`  - Research MCPs: none configured (auto-fallback to free built-in/local tools)`);
}

if (backupCreated) {
  console.log(`\nPrevious files backed up to:\n  ${BACKUP_DIR}`);
}

console.log("\nNext steps:");
console.log("  1. Run: opencode debug agents");
console.log("  2. Open any project in OpenCode and run: /init-project");
console.log("  3. Start coding with: /feature <description>  OR  research with: /research <topic>");
