# Token Optimisation Watch — 2026-11-22

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, file tools only, no shell. No config, skill, budget, router policy or agent was changed.

## Research availability

`webfetch` works: `https://opencode.ai/changelog` fetched today — frontier still v2.3.2 (2026-11-18), unchanged. `websearch` was not attempted (unavailable in prior watches, HTTP 402) and is not relied on. Config re-verified by read-only read/grep. No public rtk/caveman release notes reachable via the working tool; those stay on local evidence only.

## Verdict

Nothing newly worth adopting appeared today. The upstream frontier is unchanged since the 11-19/11-20/11-21 watches, and both standing proposals are still present/relevant. No new lever, no change — a valid result.

## Findings (proposals, not changes)

**1. Duplicate instruction block is still injected twice per turn — still present, worth adopting.**
- *Claim*: Both `/root/AGENTS.md` and `/home/opencode/virtual-office/AGENTS.md` sit in the `instructions` array (`opencode.jsonc:364–365`, grep- and read-confirmed today), so every role pays for the same rules twice. The root copy is a stale duplicate ("2M/day", "Procedure (draft)") against the in-force project copy ("4,000,000", "in force"). Present today: yes, lines 364 and 365 exactly.
- *Source*: `/root/.config/opencode/opencode.jsonc:360–366` (read), `:364–365` (grep), 2026-11-22; `token-watch-2026-11-21.md`, `-11-20.md`.
- *Expected token effect*: dropping one entry removes ≈14 kB ≈ **3.5k input tokens/turn**; at ~91% `cache_read` prefix re-read the real gain is 1M-window headroom and free-quota preservation (money ~US$0.02–0.05/day). Unmeasured term: turns/day — confirm via `GET /api/agency/metrics` (shell/API not used today).
- *Risk*: low — one-line edit, no restart, project copy is a strict superset. Risk is future rule divergence hidden by the duplicate; confirm the superset before editing. This role may not edit `opencode.jsonc` — proposal for the orchestrator only.

**2. Background-compaction pin — still relevant, no action yet.**
- *Claim*: v2.3.1 prepares the compaction summary in the background; an unused summary still costs tokens. The office is pinned at v2.1.3, so it is not exposed yet. Relevant today: yes, as a condition on leaving the pin.
- *Source*: `https://opencode.ai/changelog` v2.3.1 (2026-11-18), fetched 2026-11-22; carried from `token-watch-2026-11-19.md`, `-11-20.md`, `-11-21.md`.
- *Expected token effect*: none while pinned; avoids an unmeasured per-compaction cost on upgrade if `compaction.background: false` is set.
- *Risk*: none today — no change proposed; config edit is orchestrator-only.

**3. No new upstream lever today — no action.**
- *Claim*: changelog frontier is still v2.3.2 (2026-11-18); its token-relevant items (GPT-6.2 Responses-route caching, `webfetch` url/format trimming, background compaction, 500-char Code Mode summaries) are either inapplicable to the v2.1.3-pinned office or already logged on 11-19/11-20. Nothing new since the last watch.
- *Source*: `https://opencode.ai/changelog`, fetched 2026-11-22.
- *Expected token effect*: none today.
- *Risk*: none — no change proposed.

## Watch

On leaving v2.1.3, pin `compaction.background: false` unless measured (carried from 11-19/11-20/11-21). Re-check no route names retired MiniMax M2.x; `minimax-coding-plan` stays direct, never via the caveman proxy (carried from 11-19).

## Evidence

Read `token-watch-2026-11-21.md` and `-11-20.md` in full today; read `/root/.config/opencode/opencode.jsonc:357–367` and grepped it for `AGENTS` — both entries still at lines 364–365. Fetched `https://opencode.ai/changelog` — newest entry v2.3.2 (2026-11-18), unchanged. All items remain proposals; nothing changed.
