# Playbook: `news-brief` (Domestic, International & Trade Press Synthesis)

Use when monitoring or synthesizing news, industry developments, policy/market shifts, or multi-perspective events across Vietnam press, international press, and specialized trade publications.

## 1. Stream Split (Parallel Collection)
- **Stream A — Vietnam Mainstream & Business Press (`sources/vn-press.md`)**:
  - Target: `vnexpress.net`, `tuoitre.vn`, `thanhnien.vn`, `cafef.vn`, `cafebiz.vn`, `vneconomy.vn`, `vietcetera.com`.
  - Goal: Domestic developments, local market impact, official statements, and regulatory context.
- **Stream B — International & Specialized Trade Press (`sources/intl-trade.md`)**:
  - Target: `reuters.com`, `bloomberg.com`, `ft.com`, `techcrunch.com`, `theverge.com`, `arstechnica.com`, `infoq.com`, `thenewstack.io`, `brandsvietnam.com`, `advertisingvietnam.com`, `genk.vn`, `tinhte.vn` (filtered to the relevant industry).
  - Goal: Global context, primary reporting, technical/business analysis, and expert commentary.
- **Stream C — Public Reaction & Fact-Check (`sources/reactions.md`)** *(optional for Standard/Deep)*:
  - Target: `news.ycombinator.com`, `reddit.com`, `threads.net`, `x.com`.
  - Goal: Practitioner/public reaction and alternative viewpoints.

## 2. Audit Focus (`research-auditor`)
- **Aggressive Syndication Dedup**: Vietnamese news sites frequently republish or rewrite the same press release or Reuters/Bloomberg piece. Trace back to the **original/primary article** and collapse duplicates.
- **Strict Date Verification**: Every key event must include an exact publication/event date. Flag any outdated article that surfaced in search.
- **Multi-Perspective Balance**: Explicitly note where domestic reporting, international analysis, and public reaction diverge.

## 3. Required Sections in `report.md`
1. **Executive Brief (Tóm tắt nhanh 5–7 gạch đầu dòng)**
2. **Timeline / Key Developments** (with dates and primary links)
3. **Multi-Perspective Analysis**: Domestic VN angle vs. International/Industry angle vs. Market/Community reaction.
4. **Implications & What to Watch Next**
5. **Contradictions, Unverified Claims & Source Directory** (tagged `[Tier A / B / C]`).
