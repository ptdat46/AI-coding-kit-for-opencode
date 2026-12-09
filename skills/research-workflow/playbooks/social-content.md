# Playbook: `social-content` (Social Media Trends & Viral Content Formula)

Use when analyzing what audiences are talking about on Threads, Facebook, TikTok, X, or Reddit and reverse-engineering what content formats/hooks attract high engagement.

## 1. Stream Split (Parallel Collection)
- **Stream A — Viral / High-Engagement Post Sampling (`sources/posts.md`)**:
  - Target: Primary platform requested (e.g., `threads.net`, `facebook.com`, `tiktok.com`, `x.com`, `reddit.com`).
  - Goal: Collect **15–25 concrete high-engagement posts/threads** within the time window.
  - Record per post: `Topic/Theme | Author/Account Type | Hook (exact first 1–2 lines) | Format (short text / story / contrarian take / list / Q&A / carousel / meme) | Engagement (likes/replies/reposts if visible) | Why people replied | Date | URL`.
- **Stream B — Social Trend Trackers & Industry Analysis (`sources/trend-reports.md`)**:
  - Target: `younetmedia.com` (SocialTrend Ranking VN), `buzzmetrics.com`, `advertisingvietnam.com`, `brandsvietnam.com`.
  - Goal: Top trending topics/hashtags in Vietnam (or target region) and platform algorithm/format shifts.
- **Stream C — Audience Pain Points & Contrarian Angles (`sources/comments.md`)**:
  - Target: Comment sections & community discussions (`reddit.com`, `threads.net`, public FB discussions).
  - Goal: Capture verbatim audience language, debates/camp splits, and what makes users stop scrolling or leave a reply.

## 2. Audit Focus (`research-auditor`)
- Collapse copy-pasted seeding posts across multiple pages so repost chains are not mistaken for organic trends.
- Separate **organic high-discussion topics** from **paid/rage-bait/giveaway engagement**.
- Verify that every pattern or "viral formula" claimed in the report is backed by at least 2–3 real sampled posts with URLs.

## 3. Copywriting Hook Audit *(inspired by agency-agents Marketing)*
When producing sample posts/templates for the user, DO NOT output generic first-draft AI copy. Run an explicit **Draft → Critique → Polish** pass on 3–5 concrete post drafts grounded in the sampled winning posts:
- **Scroll-Stopper Hook (First 1–2 lines)**: Does it trigger curiosity, contrarian tension, or immediate relatability without clickbait fluff?
- **Platform Fit**: Matches real observed length, line breaks, and tone (e.g., Threads conversational/punchy/opinionated; Facebook storytelling/structured).
- **Reply Trigger**: Ends with a natural debate point, lived-experience prompt, or open question that earns real comments (not robotic "Bạn nghĩ sao? Comment bên dưới nhé!").
- **Anti-AI-Slop Check**: Remove generic buzzwords, corporate clichés, and over-formatted emoji lists unless genuinely used by top-performing accounts in the sample.

Score each draft (`Hook / Platform Fit / Reply Trigger` on 1–5) and polish any draft scoring `< 4` before including it in `report.md`.

## 4. Required Sections in `report.md`
1. **Top Trending Topics Right Now**: Ranked themes with camp splits (if controversial) and linked real examples.
2. **Content Anatomy (Công thức bài viết thu hút)**:
   - Hook patterns (2 dòng đầu giữ chân người đọc)
   - Length, tone, and formatting norms specific to the platform
   - What triggers replies/reposts vs what flops
3. **Ready-to-Use Post Drafts + Hook Audit**: 3–5 polished, platform-native sample posts (each with target angle, why the hook works based on sampled winners, and audit score).
4. **Sampled Posts Table & Limitations**: Links, dates, and any platform access limits.
