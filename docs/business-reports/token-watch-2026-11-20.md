# Token Optimisation Watch — 2026-11-20

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, file tools only, no shell. No config, skill, budget, router policy or agent was changed.

## Research availability

`webfetch` works: `https://opencode.ai/changelog` fetched today. `websearch` is unavailable (HTTP 402). No public rtk or caveman release notes are reachable through the working tool, so those tools are assessed on local evidence only — not chased.

## Verdict

Nothing newly released today is worth adopting. The upstream frontier is unchanged since the 2026-11-19 watch. One standing proposal remains open and was re-verified present today.

## Findings (proposals, not changes)

**1. Duplicate instruction block is still injected twice per turn — worth adopting.**
- *Claim*: Both `/root/AGENTS.md` and `/home/opencode/virtual-office/AGENTS.md` sit in the `instructions` array (`opencode.jsonc:364–365`), so every role pays for the same rules twice. The root copy is a stale duplicate (says "2M/day", "Procedure (draft)") against the in-force project copy ("4,000,000", "in force").
- *Source*: `/root/.config/opencode/opencode.jsonc:364–365` (grep, 2026-11-20); `token-watch-2026-11-17.md`, `-11-19.md`.
- *Expected token effect*: removing one entry drops ≈14 kB ≈ **3.5k input tokens/turn**; at ~91% `cache_read` prefix re-read the real gain is 1M-window headroom and free-quota preservation (money ~US$0.02–0.05/day). Unmeasured term: turns/day — confirm via `GET /api/agency/metrics`.
- *Risk*: low — one-line edit, no restart, project copy is a strict superset. Risk is a future rule divergence being hidden by the duplicate; confirm the superset before editing. This role may not edit `opencode.jsonc` — proposal for the orchestrator only.

**2. No new upstream token lever — no action.**
- *Claim*: changelog frontier is still v2.3.2 (2026-11-18). Its and v2.3.1's token-relevant items (GPT-6.2 Responses-route caching, `webfetch` url/format trimming, background compaction, 500-char Code Mode summaries) are either inapplicable to the v2.1.3-pinned office or already logged on 11-19.
- *Source*: `https://opencode.ai/changelog`, fetched 2026-11-20.
- *Expected token effect*: none today.
- *Risk*: none — no change proposed.

## Watch

On leaving v2.1.3, pin `compaction.background: false` unless measured: an unused background summary still costs tokens (carried from 11-19).

## Evidence

`token-watch-2026-11-19.md`, `-11-17.md` read in full; `opencode.jsonc:364–365` grep-matched today; `https://opencode.ai/changelog` fetched today (frontier v2.3.2, unchanged).
