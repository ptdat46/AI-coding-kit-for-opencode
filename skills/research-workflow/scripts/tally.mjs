#!/usr/bin/env node
/**
 * Deterministic audit & tally helper for research-auditor (zero external dependencies, Node 18+).
 * Inspired by founder-skill's deterministic calculation scripts — never guesses missing numbers.
 *
 * Usage:
 *   node tally.mjs dedup <file1.md> [file2.md ...]
 *   node tally.mjs jd <file1.md> [file2.md ...] --skills "Spring Boot,Kafka,Docker,Kubernetes,AWS,PostgreSQL,Redis"
 *   node tally.mjs stats <file1.md> [file2.md ...] --column "Price"
 */

import fs from "node:fs";

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "igshid",
  "ref",
  "ref_src",
  "si",
  "spm",
]);

const URL_RE = /https?:\/\/[^\s<>)\]|"'`]+/g;

const LEVEL_PATTERNS = [
  ["Lead/Principal", /\b(lead|principal|staff|architect|manager)\b/i],
  ["Senior", /\b(senior|sr\.?|chuyên viên cao cấp)\b/i],
  ["Middle", /\b(middle|mid-?level|mid)\b/i],
  ["Junior", /\b(junior|jr\.?)\b/i],
  ["Fresher/Intern", /\b(fresher|intern|thực tập|entry[- ]?level)\b/i],
];

function normalizeUrl(rawUrl) {
  const cleaned = rawUrl.replace(/[.,;:!?]+$/, "");
  try {
    const u = new URL(cleaned);
    u.protocol = u.protocol.toLowerCase();
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, "");
    u.pathname = u.pathname.replace(/\/+$/, "") || "/";
    u.hash = "";
    const kept = [];
    for (const [k, v] of u.searchParams.entries()) {
      if (!TRACKING_PARAMS.has(k.toLowerCase())) {
        kept.push([k, v]);
      }
    }
    kept.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
    u.search = kept.length ? "?" + new URLSearchParams(kept).toString() : "";
    return u.toString();
  } catch {
    return cleaned;
  }
}

function readFiles(paths) {
  return paths.map((p) => {
    if (!fs.existsSync(p)) {
      console.error(`Error: file not found: ${p}`);
      process.exit(1);
    }
    return [p, fs.readFileSync(p, "utf8")];
  });
}

function parseMarkdownTables(text) {
  const rows = [];
  const lines = text.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith("|") && i + 1 < lines.length) {
      const sep = lines[i + 1].trim();
      if (sep.startsWith("|") && /^[\|\s:\-]+$/.test(sep)) {
        const headers = line
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((h) => h.trim());
        i += 2;
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          const cells = lines[i]
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());
          const row = {};
          for (let idx = 0; idx < headers.length; idx++) {
            row[headers[idx]] = cells[idx] ?? "";
          }
          rows.push(row);
          i++;
        }
        continue;
      }
    }
    i++;
  }
  return rows;
}

function parseNumber(raw) {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (["n/a", "na", "-", "none", "unknown"].includes(s)) return null;
  const m = s.match(/(\d+(?:[.,]\d+)*)\s*(k|m|b|tr|triệu|nghìn|ngàn)?/);
  if (!m) return null;
  let numStr = m[1];
  const unit = m[2];

  if (numStr.includes(".") && !numStr.includes(",")) {
    const parts = numStr.split(".");
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      numStr = parts.join("");
    }
  } else if (numStr.includes(",") && !numStr.includes(".")) {
    const parts = numStr.split(",");
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      numStr = parts.join("");
    } else {
      numStr = numStr.replace(",", ".");
    }
  } else {
    numStr = numStr.replace(/,/g, "");
  }

  let val = Number.parseFloat(numStr);
  if (Number.isNaN(val)) return null;

  const mult = {
    k: 1_000,
    nghìn: 1_000,
    ngàn: 1_000,
    m: 1_000_000,
    tr: 1_000_000,
    triệu: 1_000_000,
    b: 1_000_000_000,
  };
  if (unit && mult[unit]) val *= mult[unit];
  return val;
}

function median(sorted) {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cmdDedup(paths) {
  const files = readFiles(paths);
  const seen = new Map();
  let totalRaw = 0;

  for (const [fname, text] of files) {
    const matches = text.match(URL_RE) || [];
    for (const raw of matches) {
      const norm = normalizeUrl(raw);
      if (!seen.has(norm)) seen.set(norm, []);
      seen.get(norm).push(fname);
      totalRaw++;
    }
  }

  const domains = new Map();
  const dupUrls = [];
  for (const [u, fsList] of seen.entries()) {
    let dom = "(unknown)";
    try {
      dom = new URL(u).hostname;
    } catch {}
    domains.set(dom, (domains.get(dom) || 0) + 1);
    if (fsList.length > 1) dupUrls.push([u, fsList]);
  }

  console.log("# URL Deduplication Summary");
  console.log(`- **Files scanned**: ${files.length}`);
  console.log(`- **Raw URLs found**: ${totalRaw}`);
  console.log(`- **Unique normalized URLs**: ${seen.size}`);
  console.log(`- **Duplicate URL occurrences removed**: ${totalRaw - seen.size}`);
  console.log("\n## Unique Sources by Domain");
  console.log("| Domain | Unique URLs |");
  console.log("| --- | ---: |");
  for (const [dom, cnt] of [...domains.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`| ${dom} | ${cnt} |`);
  }

  if (dupUrls.length > 0) {
    console.log("\n## Duplicate URLs Detected");
    for (const [u, fsList] of dupUrls.sort((a, b) => a[0].localeCompare(b[0]))) {
      const uniqFiles = [...new Set(fsList)].sort().join(", ");
      console.log(`- \`${u}\` (${fsList.length}x across: ${uniqFiles})`);
    }
  }
}

function cmdJd(paths, skillsCsv) {
  const files = readFiles(paths);
  const allRows = [];
  for (const [, text] of files) {
    allRows.push(...parseMarkdownTables(text));
  }

  const dedupRows = [];
  const seenKeys = new Set();
  for (const row of allRows) {
    const joined = Object.values(row).join(" | ");
    const urls = joined.match(URL_RE);
    const key = urls && urls[0] ? normalizeUrl(urls[0]) : joined.toLowerCase().trim();
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    dedupRows.push(row);
  }

  const n = dedupRows.length;
  if (n === 0) {
    console.log("No markdown table rows found in the provided files.");
    return;
  }

  const levelCounts = new Map();
  for (const row of dedupRows) {
    const blob = Object.values(row).join(" ");
    let matched = false;
    for (const [label, re] of LEVEL_PATTERNS) {
      if (re.test(blob)) {
        levelCounts.set(label, (levelCounts.get(label) || 0) + 1);
        matched = true;
        break;
      }
    }
    if (!matched) {
      levelCounts.set("Unspecified", (levelCounts.get("Unspecified") || 0) + 1);
    }
  }

  console.log(`# JD Sample Tally (n = ${n} deduplicated rows)`);
  console.log("\n## Seniority Level Distribution");
  console.log("| Level | Count | Share |");
  console.log("| --- | ---: | ---: |");
  for (const [label, cnt] of [...levelCounts.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`| ${label} | ${cnt}/${n} | ${((cnt / n) * 100).toFixed(1)}% |`);
  }

  if (skillsCsv) {
    const skills = skillsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const skillCounts = new Map(skills.map((s) => [s, 0]));
    for (const row of dedupRows) {
      const blob = Object.values(row).join(" ");
      for (const skill of skills) {
        const re = new RegExp(`(?<!\\w)${escapeRegex(skill)}(?!\\w)`, "i");
        if (re.test(blob)) {
          skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
        }
      }
    }
    console.log("\n## Skill Frequency");
    console.log("| Skill | Mentions | Share |");
    console.log("| --- | ---: | ---: |");
    for (const skill of [...skills].sort(
      (a, b) => skillCounts.get(b) - skillCounts.get(a) || a.localeCompare(b)
    )) {
      const cnt = skillCounts.get(skill);
      console.log(`| ${skill} | ${cnt}/${n} | ${((cnt / n) * 100).toFixed(1)}% |`);
    }
  }
}

function cmdStats(paths, columnQuery) {
  const files = readFiles(paths);
  const values = [];
  let missing = 0;
  const matchedHeaders = new Set();

  for (const [, text] of files) {
    for (const row of parseMarkdownTables(text)) {
      const targetKey = Object.keys(row).find((k) =>
        k.toLowerCase().includes(columnQuery.toLowerCase())
      );
      if (!targetKey) continue;
      matchedHeaders.add(targetKey);
      const val = parseNumber(row[targetKey]);
      if (val === null) missing++;
      else values.push(val);
    }
  }

  console.log(`# Numeric Column Stats (query: \`${columnQuery}\`)`);
  const headersList = [...matchedHeaders].sort().join(", ") || "None";
  if (values.length === 0) {
    console.log(`- **Matched headers**: ${headersList}`);
    console.log(`- **Valid numeric values**: 0 (missing/N/A: ${missing})`);
    return;
  }

  values.sort((a, b) => a - b);
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const fmt = (v) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  console.log(`- **Matched headers**: ${headersList}`);
  console.log(`- **Valid sample size (n)**: ${values.length} (missing/N/A: ${missing})`);
  console.log(`- **Min**: ${fmt(values[0])}`);
  console.log(`- **Median**: ${fmt(median(values))}`);
  console.log(`- **Mean**: ${fmt(mean)}`);
  console.log(`- **Max**: ${fmt(values[values.length - 1])}`);
}

const args = process.argv.slice(2);
const command = args[0];
if (!command || ["-h", "--help"].includes(command)) {
  console.log(
    "Usage:\n  node tally.mjs dedup <file1.md> [...]\n  node tally.mjs jd <file1.md> [...] --skills \"A,B,C\"\n  node tally.mjs stats <file1.md> [...] --column \"Price\""
  );
  process.exit(0);
}

const files = [];
let skills = null;
let column = null;

for (let i = 1; i < args.length; i++) {
  if (args[i] === "--skills" && args[i + 1]) {
    skills = args[++i];
  } else if (args[i].startsWith("--skills=")) {
    skills = args[i].slice("--skills=".length);
  } else if (args[i] === "--column" && args[i + 1]) {
    column = args[++i];
  } else if (args[i].startsWith("--column=")) {
    column = args[i].slice("--column=".length);
  } else {
    files.push(args[i]);
  }
}

if (files.length === 0) {
  console.error("Error: provide at least one markdown file.");
  process.exit(1);
}

if (command === "dedup") {
  cmdDedup(files);
} else if (command === "jd") {
  cmdJd(files, skills);
} else if (command === "stats") {
  if (!column) {
    console.error("Error: --column is required for stats.");
    process.exit(1);
  }
  cmdStats(files, column);
} else {
  console.error(`Unknown command: ${command}`);
  process.exit(1);
}
