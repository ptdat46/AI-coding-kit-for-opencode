#!/usr/bin/env python3
"""
Deterministic audit & tally helper for research-auditor (standard library only).
Inspired by founder-skill's deterministic Python tools — never guesses missing numbers.

Usage:
  python tally.py dedup <file1.md> [file2.md ...]
  python tally.py jd <file1.md> [file2.md ...] [--skills "Spring Boot,Kafka,Docker,Kubernetes,AWS,PostgreSQL,Redis,Microservices"]
  python tally.py stats <file1.md> [file2.md ...] --column "Price"
"""

import argparse
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

TRACKING_PARAMS = {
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
}

URL_RE = re.compile(r"https?://[^\s<>)\]|\"'`]+")

LEVEL_PATTERNS = [
    ("Lead/Principal", re.compile(r"\b(lead|principal|staff|architect|manager)\b", re.I)),
    ("Senior", re.compile(r"\b(senior|sr\.?|chuyên viên cao cấp)\b", re.I)),
    ("Middle", re.compile(r"\b(middle|mid-?level|mid)\b", re.I)),
    ("Junior", re.compile(r"\b(junior|jr\.?)\b", re.I)),
    ("Fresher/Intern", re.compile(r"\b(fresher|intern|thực tập|entry[- ]?level)\b", re.I)),
]


def normalize_url(raw_url: str) -> str:
    url = raw_url.rstrip(".,;:!?")
    try:
        parsed = urlparse(url)
        scheme = parsed.scheme.lower()
        netloc = parsed.netloc.lower()
        if netloc.startswith("www."):
            netloc = netloc[4:]
        path = parsed.path.rstrip("/") or "/"
        query_items = [
            (k, v)
            for k, v in parse_qsl(parsed.query, keep_blank_values=False)
            if k.lower() not in TRACKING_PARAMS
        ]
        query = urlencode(sorted(query_items))
        return urlunparse((scheme, netloc, path, "", query, ""))
    except Exception:
        return url


def read_files(paths: list[str]) -> list[tuple[str, str]]:
    contents = []
    for p in paths:
        path = Path(p)
        if not path.exists():
            print(f"Error: file not found: {p}", file=sys.stderr)
            sys.exit(1)
        contents.append((str(path), path.read_text(encoding="utf-8", errors="replace")))
    return contents


def parse_markdown_tables(text: str) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    lines = text.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if line.startswith("|") and i + 1 < len(lines):
            sep = lines[i + 1].strip()
            if sep.startswith("|") and re.match(r"^[\|\s:\-]+$", sep):
                headers = [h.strip() for h in line.strip("|").split("|")]
                i += 2
                while i < len(lines) and lines[i].strip().startswith("|"):
                    cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                    if len(cells) < len(headers):
                        cells += [""] * (len(headers) - len(cells))
                    row = {headers[idx]: cells[idx] for idx in range(len(headers))}
                    rows.append(row)
                    i += 1
                continue
        i += 1
    return rows


def parse_number(raw: str) -> float | None:
    if not raw:
        return None
    s = raw.strip().lower()
    if s in {"n/a", "na", "-", "none", "unknown"}:
        return None
    # Match first numeric token with optional unit suffix (k, m, tr, triệu, nghìn)
    m = re.search(r"(\d+(?:[.,]\d+)*)\s*(k|m|b|tr|triệu|nghìn|ngàn)?", s)
    if not m:
        return None
    num_str, unit = m.group(1), m.group(2)
    # Handle thousands separators like 250.000 or 1,200
    if "." in num_str and "," not in num_str:
        parts = num_str.split(".")
        if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3):
            num_str = "".join(parts)
    elif "," in num_str and "." not in num_str:
        parts = num_str.split(",")
        if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3):
            num_str = "".join(parts)
        else:
            num_str = num_str.replace(",", ".")
    else:
        num_str = num_str.replace(",", "")
    try:
        val = float(num_str)
    except ValueError:
        return None
    multipliers = {
        "k": 1_000,
        "nghìn": 1_000,
        "ngàn": 1_000,
        "m": 1_000_000,
        "tr": 1_000_000,
        "triệu": 1_000_000,
        "b": 1_000_000_000,
    }
    if unit in multipliers:
        val *= multipliers[unit]
    return val


def cmd_dedup(paths: list[str]) -> None:
    files = read_files(paths)
    seen: dict[str, list[str]] = defaultdict(list)
    total_raw = 0

    for fname, text in files:
        for match in URL_RE.findall(text):
            norm = normalize_url(match)
            seen[norm].append(fname)
            total_raw += 1

    unique_count = len(seen)
    dup_urls = {u: fs for u, fs in seen.items() if len(fs) > 1}
    domains = Counter(urlparse(u).netloc for u in seen)

    print("# URL Deduplication Summary")
    print(f"- **Files scanned**: {len(files)}")
    print(f"- **Raw URLs found**: {total_raw}")
    print(f"- **Unique normalized URLs**: {unique_count}")
    print(f"- **Duplicate URL occurrences removed**: {total_raw - unique_count}")
    print("\n## Unique Sources by Domain")
    print("| Domain | Unique URLs |")
    print("| --- | ---: |")
    for dom, cnt in domains.most_common():
        print(f"| {dom or '(unknown)'} | {cnt} |")

    if dup_urls:
        print("\n## Duplicate URLs Detected")
        for u, fs in sorted(dup_urls.items()):
            print(f"- `{u}` ({len(fs)}x across: {', '.join(sorted(set(fs)))})")


def cmd_jd(paths: list[str], skills_csv: str | None) -> None:
    files = read_files(paths)
    all_rows: list[dict[str, str]] = []
    for _, text in files:
        all_rows.extend(parse_markdown_tables(text))

    # Deduplicate JD rows by normalized URL if present, otherwise by full row signature
    dedup_rows: list[dict[str, str]] = []
    seen_keys: set[str] = set()
    for row in all_rows:
        joined = " | ".join(row.values())
        urls = URL_RE.findall(joined)
        key = normalize_url(urls[0]) if urls else joined.lower().strip()
        if not key or key in seen_keys:
            continue
        seen_keys.add(key)
        dedup_rows.append(row)

    n = len(dedup_rows)
    if n == 0:
        print("No markdown table rows found in the provided files.")
        return

    level_counts: Counter[str] = Counter()
    for row in dedup_rows:
        blob = " ".join(row.values())
        matched = False
        for label, pattern in LEVEL_PATTERNS:
            if pattern.search(blob):
                level_counts[label] += 1
                matched = True
                break
        if not matched:
            level_counts["Unspecified"] += 1

    print(f"# JD Sample Tally (n = {n} deduplicated rows)")
    print("\n## Seniority Level Distribution")
    print("| Level | Count | Share |")
    print("| --- | ---: | ---: |")
    for label, cnt in level_counts.most_common():
        pct = (cnt / n) * 100
        print(f"| {label} | {cnt}/{n} | {pct:.1f}% |")

    if skills_csv:
        skills = [s.strip() for s in skills_csv.split(",") if s.strip()]
        skill_counts: Counter[str] = Counter()
        for row in dedup_rows:
            blob = " ".join(row.values())
            for skill in skills:
                pattern = re.compile(r"(?<!\w)" + re.escape(skill) + r"(?!\w)", re.I)
                if pattern.search(blob):
                    skill_counts[skill] += 1

        print("\n## Skill Frequency")
        print("| Skill | Mentions | Share |")
        print("| --- | ---: | ---: |")
        for skill in sorted(skills, key=lambda s: (-skill_counts[s], s.lower())):
            cnt = skill_counts[skill]
            pct = (cnt / n) * 100
            print(f"| {skill} | {cnt}/{n} | {pct:.1f}% |")


def cmd_stats(paths: list[str], column_query: str) -> None:
    files = read_files(paths)
    values: list[float] = []
    missing = 0
    matched_headers: set[str] = set()

    for _, text in files:
        for row in parse_markdown_tables(text):
            target_key = None
            for k in row:
                if column_query.lower() in k.lower():
                    target_key = k
                    matched_headers.add(k)
                    break
            if target_key is None:
                continue
            val = parse_number(row[target_key])
            if val is None:
                missing += 1
            else:
                values.append(val)

    print(f"# Numeric Column Stats (query: `{column_query}`)")
    if not values:
        print(f"- **Matched headers**: {', '.join(sorted(matched_headers)) or 'None'}")
        print(f"- **Valid numeric values**: 0 (missing/N/A: {missing})")
        return

    print(f"- **Matched headers**: {', '.join(sorted(matched_headers))}")
    print(f"- **Valid sample size (n)**: {len(values)} (missing/N/A: {missing})")
    print(f"- **Min**: {min(values):,.2f}")
    print(f"- **Median**: {statistics.median(values):,.2f}")
    print(f"- **Mean**: {statistics.mean(values):,.2f}")
    print(f"- **Max**: {max(values):,.2f}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Deterministic research audit & tally tool")
    sub = parser.add_subparsers(dest="command", required=True)

    p_dedup = sub.add_parser("dedup", help="Deduplicate URLs across source markdown files")
    p_dedup.add_argument("files", nargs="+")

    p_jd = sub.add_parser("jd", help="Count seniority levels and skill frequency from JD tables")
    p_jd.add_argument("files", nargs="+")
    p_jd.add_argument("--skills", help="Comma-separated list of skills to count")

    p_stats = sub.add_parser("stats", help="Compute min/median/mean/max for a markdown table column")
    p_stats.add_argument("files", nargs="+")
    p_stats.add_argument("--column", required=True, help="Substring of column header to aggregate")

    args = parser.parse_args()
    if args.command == "dedup":
        cmd_dedup(args.files)
    elif args.command == "jd":
        cmd_jd(args.files, args.skills)
    elif args.command == "stats":
        cmd_stats(args.files, args.column)


if __name__ == "__main__":
    main()
