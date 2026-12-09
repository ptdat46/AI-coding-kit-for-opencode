# Playbook: `product-trend` (Trending Products & Shopee Verification)

Use when discovering hot/trending products and verifying real availability, pricing, demand, and customer pain points on Shopee (or other e-commerce platforms).

## 1. Clarify Intent at Gate (if missing)
Ask briefly if the user is researching to: **(a) Nhập hàng bán (cần biên lợi nhuận & cạnh tranh vừa phải)**, **(b) Làm Affiliate/Content (cần dễ viral, hoa hồng tốt)**, or **(c) Khảo sát 1 ngành hàng cụ thể**.

## 2. Two-Stage Funnel (Parallel Collection)
Because Shopee aggressively blocks raw scrapers, NEVER start by blindly scraping Shopee. Always run **Trend Discovery → Marketplace Verification**:

- **Stream A — E-Commerce Reports & Search Trends (`sources/market-trends.md`)**:
  - Target: `metric.vn`, `youneteci.com`, `trends.google.com` (`geo=VN`), `brandsvietnam.com`, `cafebiz.vn`.
  - Goal: Fast-growing categories and top-selling product groups in the requested time window.
- **Stream B — Social Demand & Viral Signals (`sources/social-signals.md`)**:
  - Target: TikTok Creative Center, `threads.net`, `facebook.com` public pages/groups, `youtube.com` review/unbox videos.
  - Goal: 10–15 concrete candidate products people are actively asking for, reviewing, or buying right now.
- **Stream C — Shopee Verification (`sources/shopee-check.md`)**:
  - Input: Candidate product keywords from Streams A & B (or user-specified niche).
  - Connector strategy:
    - Tier 1 (`Apify MCP`): Run Shopee scraper for structured price, sold count, rating, Mall flag, URLs.
    - Tier 2/3 (`browser` in-app): Search directly on `shopee.vn` for top candidates to read real price range, sold count, and 1–3 star reviews. If Shopee triggers login/captcha, pause and note it clearly or ask the user to complete login.
    - Tier 3 fallback (`websearch` `site:shopee.vn "<product>"`): Confirm availability, URLs, and reference prices; explicitly mark real-time sold count as `N/A (login/bot wall)`.

## 3. Audit Focus (`research-auditor`)
- Filter out obvious affiliate spam / paid seeding hype lacking real buyer demand.
- Run `tally.mjs dedup` and `tally.mjs stats --column "Price"` (or `tally.py`, plus sold/engagement columns when numeric) on `sources/shopee-check.md` to compute exact price/sales ranges without guessing.
- Ensure every shortlisted product has a verified Shopee link and clearly marks which metrics were directly observed vs unavailable.
- Extract recurring **1–3 star customer complaints** (real product/service gaps).

## 4. Opportunity Scorecard & Multi-Lens Critique *(inspired by founder-board)*
For the top 3–5 shortlisted products, evaluate each candidate through **4 explicit scoring lenses (1–5 scale, grounded in collected evidence, never guessed)**:
1. **Demand Velocity (Đà tăng trưởng nhu cầu)**: Is demand rising across multiple channels (reports + social + Shopee), or just 1 viral clip?
2. **Margin & Price Room (Biên lợi nhuận & Dư địa giá)**: Price range vs perceived value; flag race-to-the-bottom price wars.
3. **Competition & Moat (Mức độ cạnh tranh)**: Shopee Mall / official brand dominance vs room for differentiated sellers.
4. **Durability / Fade Risk (Rủi ro sớm nở tối tàn)**: Evergreen utility vs short-lived fad, plus shipping/return/warranty risk from 1–3 star reviews.

Assign an explicit verdict per candidate: **`GO` | `TEST SMALL` | `PASS`** with the #1 killer risk that would invalidate it.

## 5. Required Sections in `report.md`
1. **Top Trending Shortlist (Bảng tổng hợp sản phẩm)**: Product | Category | Why It's Trending (Signal + Source) | Shopee Status & Price Range | Observed Sales/Competition | Link.
2. **Opportunity Scorecard & Critique Table**: Side-by-side 4-lens scores + Verdict (`GO / TEST SMALL / PASS`) + #1 Killer Risk.
3. **Deep-Dive per Top 3–5 Picks**: Target buyer, why it converts, customer pain points from 1–3 star reviews, differentiation angle.
4. **Risks & Saturation Warnings**: Price wars, seasonal decay, shipping/return issues, or Mall dominance.
5. **Sources & Verification Limits**: Clearly state which Shopee metrics were verified live vs search-indexed.
