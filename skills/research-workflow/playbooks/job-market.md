# Playbook: `job-market` (Hiring Trends, Level Split & JD Analysis)

Use when researching whether a tech stack/role is still in demand, which seniority levels hire most, what JDs actually require, and what to study to apply (e.g., Java Developer market in Vietnam).

## 1. Stream Split (Parallel Collection)
- **Stream A — Live JD Sampling (`sources/jds.md`)**:
  - Target: `itviec.com`, `topdev.vn`, `topcv.vn`, `vietnamworks.com`, `linkedin.com/jobs` (+ user-added sites).
  - Goal: Collect a real sample of **15–30 active JDs** for the target role/stack in the specified region and time window.
  - Record per JD: `Title | Company/Domain (Bank/Fintech/Outsource/Product) | Level (Fresher/Junior/Mid/Senior/Lead) | Salary (if listed) | Required Tech & Skills | Nice-to-have | Posted Date | URL`.
- **Stream B — Market & Salary Reports (`sources/reports.md`)**:
  - Target: TopDev Vietnam IT Market Report, ITviec Salary Report, Adecco/Robert Walters guides, tech press.
  - Goal: Macro hiring trends, demand growth/decline, salary benchmarks, top hiring industries.
- **Stream C — Practitioner & Interview Reality (`sources/community.md`)**:
  - Target: `viblo.asia`, `reddit.com` (`r/vozforums`, `r/vietnam`, `r/cscareerquestions`), `voz.vn`, public Threads/Facebook dev discussions.
  - Goal: Real interview questions, competition level by seniority, hidden requirements not always obvious in JDs.

## 2. Audit Focus (`research-auditor`)
- Deduplicate identical JDs posted across multiple job boards or recruiters using `tally.mjs dedup` (or `tally.py dedup`).
- Run `tally.mjs jd .workspace/research/<run-id>/sources/jds.md --skills "<target skills>"` to count exact seniority breakdown (`Fresher / Junior / Middle / Senior / Lead`) and exact skill frequency strictly from the deduplicated JD sample (`n = X`).
- Separate macro report stats (`[Tier A]`) from JD sample observations (`[Tier B]`) and forum anecdotes (`[Tier C]`).

## 3. Required Sections in `report.md`
1. **Verdict (Kết luận nhanh)**: Demand status right now, which company types are hiring most.
2. **Seniority Breakdown**: Table of level distribution from sampled JDs + macro context (Junior vs Middle vs Senior competitiveness).
3. **JD Skill Matrix**:
   - **Must-Have (Core — xuất hiện phổ biến nhất trong JD)**
   - **High-Leverage Differentiators (Nice-to-have giúp nổi bật & deal lương cao)**
4. **Preparation Roadmap (Kiến thức cần trang bị để apply)**: Concrete study checklist, portfolio/project ideas, and common interview topics tailored to the target level.
5. **Sampled JDs & Sources + Limitations**: Transparent sample size and any blocked boards.
