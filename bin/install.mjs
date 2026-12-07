#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KIT_ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const options = {
  forceConfig: false,
  dryRun: false,
  uninstall: false,
  targetDir: null,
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
  --force-config   Overwrite existing opencode.jsonc (backup is always created first)
  --dry-run        Preview actions without modifying any files
  --uninstall      Remove kit agents, commands, and skills from OpenCode config
  --target <dir>   Install into a custom directory (default: ~/.config/opencode)
  -h, --help       Show this help message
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

console.log(`Installing AI-coding-kit-for-opencode into: ${TARGET_DIR}`);
if (options.dryRun) {
  console.log("Mode: DRY RUN (no files will be modified)\n");
}

// 1. Global AGENTS.md
copyItem(path.join(KIT_ROOT, "AGENTS.md"), path.join(TARGET_DIR, "AGENTS.md"));

// 2. Global Rules (always-loaded via opencode.jsonc instructions)
for (const file of ruleFiles) {
  copyItem(
    path.join(KIT_ROOT, "rules", file),
    path.join(TARGET_DIR, "rules", file)
  );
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

// 6. Global opencode.jsonc
const jsoncPath = path.join(TARGET_DIR, "opencode.jsonc");
const jsonPath = path.join(TARGET_DIR, "opencode.json");
const hasConfig = fs.existsSync(jsoncPath) || fs.existsSync(jsonPath);

if (!hasConfig || options.forceConfig) {
  copyItem(path.join(KIT_ROOT, "opencode.jsonc"), jsoncPath);
} else {
  console.log(
    `Kept existing OpenCode config (${fs.existsSync(jsoncPath) ? jsoncPath : jsonPath}).`
  );
  console.log("  Tip: ensure \"instructions\": [\"~/.config/opencode/rules/*.md\"] is included, or pass --force-config.");
}

console.log("\nInstalled:");
console.log(`  - AGENTS.md`);
console.log(`  - ${ruleFiles.length} rules (${ruleFiles.join(", ")})`);
console.log(`  - ${agentFiles.length} agents (${agentFiles.map((f) => f.replace(/\.md$/, "")).join(", ")})`);
console.log(`  - ${commandFiles.length} commands (${commandFiles.map((f) => "/" + f.replace(/\.md$/, "")).join(", ")})`);
console.log(`  - ${skillDirs.length} skills (${skillDirs.join(", ")})`);

if (backupCreated) {
  console.log(`\nPrevious files backed up to:\n  ${BACKUP_DIR}`);
}

console.log("\nNext steps:");
console.log("  1. Run: opencode debug agents");
console.log("  2. Open any project in OpenCode and run: /init-project");
console.log("  3. Start a feature with: /feature <description>");
