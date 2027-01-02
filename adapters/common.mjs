import fs from 'node:fs';
import path from 'node:path';

export const MARKER_START = '<!-- AI-CODING-KIT:START -->';
export const MARKER_END = '<!-- AI-CODING-KIT:END -->';

export const LANGUAGES = {
  vi: {
    code: 'vi',
    label: 'Tiếng Việt',
    short: 'Tiếng Việt (Vietnamese)',
  },
  en: {
    code: 'en',
    label: 'English',
    short: 'English',
  },
};

export const GATE_SCRIPTS = [
  'scripts/check-scope.mjs',
  'scripts/check-anti-cheating.mjs',
  'scripts/validate-delivery-contracts.mjs',
  'scripts/lib/path-match.mjs',
];

export function normalizeLang(val) {
  if (!val) return null;
  const v = val.trim().toLowerCase();
  if (v === 'vi' || v === 'vn' || v === 'vietnamese' || v === 'tieng-viet' || v === '1') {
    return 'vi';
  }
  if (v === 'en' || v === 'eng' || v === 'english' || v === '2') {
    return 'en';
  }
  return null;
}

export function renderLanguageRule(langCode) {
  if (langCode === 'vi') {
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

export function listMarkdownFiles(dirPath) {
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();
}

export function listSubdirs(dirPath) {
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: markdown };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    data[kv[1]] = value;
  }
  return { data, body: match[2] };
}

export function stripFrontmatter(markdown) {
  return parseFrontmatter(markdown).body.trimStart();
}

export function compileRulesBundle(kitRoot, langCode) {
  const parts = [];
  const globalAgents = fs.readFileSync(path.join(kitRoot, 'AGENTS.md'), 'utf8').trim();
  parts.push(globalAgents);

  const rulesDir = path.join(kitRoot, 'rules');
  for (const file of listMarkdownFiles(rulesDir)) {
    const content =
      file === 'language.md'
        ? renderLanguageRule(langCode).trim()
        : fs.readFileSync(path.join(rulesDir, file), 'utf8').trim();
    parts.push(content);
  }

  return parts.join('\n\n---\n\n');
}

export function upsertMarkedBlock(existingContent, block, startMarker = MARKER_START, endMarker = MARKER_END) {
  const wrapped = `${startMarker}\n${block.trim()}\n${endMarker}`;
  if (!existingContent || !existingContent.trim()) {
    return `${wrapped}\n`;
  }
  const startIdx = existingContent.indexOf(startMarker);
  const endIdx = existingContent.indexOf(endMarker);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = existingContent.slice(0, startIdx).trimEnd();
    const after = existingContent.slice(endIdx + endMarker.length).trimStart();
    const segments = [];
    if (before) segments.push(before);
    segments.push(wrapped);
    if (after) segments.push(after);
    return `${segments.join('\n\n')}\n`;
  }
  return `${existingContent.trimEnd()}\n\n${wrapped}\n`;
}

export function removeMarkedBlock(existingContent, startMarker = MARKER_START, endMarker = MARKER_END) {
  if (!existingContent) return '';
  const startIdx = existingContent.indexOf(startMarker);
  const endIdx = existingContent.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return existingContent;
  const before = existingContent.slice(0, startIdx).trimEnd();
  const after = existingContent.slice(endIdx + endMarker.length).trimStart();
  if (!before && !after) return '';
  if (!before) return `${after}\n`;
  if (!after) return `${before}\n`;
  return `${before}\n\n${after}\n`;
}

export function createFsContext({ kitRoot, targetDir, dryRun = false, timestamp }) {
  const ts =
    timestamp ||
    new Date()
      .toISOString()
      .replace(/[:.]/g, '-')
      .replace('T', '_')
      .slice(0, 19);
  const backupDir = path.join(targetDir, 'backups', ts);
  let backupCreated = false;

  function backupIfExists(dstPath) {
    if (!fs.existsSync(dstPath)) return;
    const rel = path.relative(targetDir, dstPath);
    const safeRel = rel.startsWith('..') ? path.basename(dstPath) : rel;
    const backupTarget = path.join(backupDir, safeRel);
    if (dryRun) {
      console.log(`  [dry-run] backup: ${dstPath} -> ${backupTarget}`);
      return;
    }
    fs.mkdirSync(path.dirname(backupTarget), { recursive: true });
    fs.cpSync(dstPath, backupTarget, { recursive: true });
    backupCreated = true;
  }

  function copyItem(srcPath, dstPath) {
    backupIfExists(dstPath);
    if (dryRun) {
      console.log(`  [dry-run] install: ${path.relative(kitRoot, srcPath)} -> ${dstPath}`);
      return;
    }
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    fs.rmSync(dstPath, { recursive: true, force: true });
    fs.cpSync(srcPath, dstPath, { recursive: true });
  }

  function writeTextFile(dstPath, content) {
    backupIfExists(dstPath);
    if (dryRun) {
      console.log(`  [dry-run] write: ${dstPath}`);
      return;
    }
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    fs.writeFileSync(dstPath, content, 'utf8');
  }

  function removeItem(dstPath) {
    if (!fs.existsSync(dstPath)) return;
    backupIfExists(dstPath);
    if (dryRun) {
      console.log(`  [dry-run] remove: ${dstPath}`);
      return;
    }
    fs.rmSync(dstPath, { recursive: true, force: true });
  }

  function copyGateScripts(baseDir = targetDir) {
    for (const rel of GATE_SCRIPTS) {
      copyItem(path.join(kitRoot, rel), path.join(baseDir, rel));
    }
  }

  function removeGateScripts(baseDir = targetDir) {
    for (const rel of GATE_SCRIPTS) {
      removeItem(path.join(baseDir, rel));
    }
  }

  function getBackupInfo() {
    return { backupCreated, backupDir };
  }

  return {
    backupIfExists,
    copyItem,
    writeTextFile,
    removeItem,
    copyGateScripts,
    removeGateScripts,
    getBackupInfo,
  };
}
