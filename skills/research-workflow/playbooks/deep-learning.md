# Playbook: `deep-learning` (Technical Knowledge & Real-World Case Studies)

Use when building a structured study guide and real-world case study synthesis for complex technical domains (e.g., System Design, Distributed Systems, Database Internals, AI Architecture).

## 1. Stream Split (Parallel Collection)
- **Stream A — Core Concepts & Mental Models (`sources/fundamentals.md`)**:
  - Target: `bytebytego.com`, `architecturenotes.co`, `martinfowler.com`, `aws.amazon.com/architecture`, `github.com` (`system-design-primer`, etc.), official docs/RFCs.
  - Goal: Canonical building blocks, trade-off frameworks, and foundational patterns.
- **Stream B — Real-World Engineering Case Studies (`sources/case-studies.md`)**:
  - Target: Netflix TechBlog, Uber Engineering, Engineering at Meta, Stripe Blog, Discord Engineering, Cloudflare Blog, Grab Engineering, VNG/Zalo Tech Blog, `highscalability.com`.
  - Goal: **4–6 concrete production case studies** with real scale numbers, bottlenecks encountered, architecture chosen, and trade-offs accepted.
- **Stream C — Deep-Dive Talks & Practical Pitfalls (`sources/deep-dives.md`)**:
  - Target: YouTube engineering talks (transcripts via `Agent-Reach` if available), `news.ycombinator.com`, `infoq.com`, `viblo.asia`.
  - Goal: Common misconceptions, interview/production pitfalls, and battle-tested lessons learned.

## 2. Audit Focus (`research-auditor`)
- Prioritize primary engineering blogs and official documentation (`[Tier A]`) over recycled SEO summaries.
- Verify scale metrics and architectural claims against the cited post (no fabricated QPS/latency numbers).
- Ensure case studies include **why** the team chose that trade-off, not just a buzzword list.

## 3. Required Sections in `report.md`
1. **Knowledge Map (Bản đồ kiến thức từ nền tảng → nâng cao)**: Clear layered progression so the learner knows what to master first.
2. **Core Concepts & Trade-Off Cheat Sheet**: Concise explanations + comparison tables (e.g., SQL vs NoSQL, Sync vs Async, Cache strategies, Consistency models).
3. **Real-World Case Studies (4–6 cases)**: For each case: *Company & Problem → Scale/Constraints → Architecture Solution → Key Trade-offs & Lessons → Primary Source URL*.
4. **Structured Study Plan & Self-Check Exercises**: Week-by-week roadmap + 3–5 practical design prompts to practice.
5. **Curated Reading/Watching List**: Annotated links grouped by level.
