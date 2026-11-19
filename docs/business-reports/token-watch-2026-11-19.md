# Token Optimisation Watch — 2026-11-19

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config change (this role may not touch `opencode.jsonc` — `daily-watch.js:66`).

> **10:15 update, 2026-11-19** — this pass supersedes the 01:53 pass. "What moved" now reflects `https://opencode.ai/changelog` as fetched by the orchestrator at ~10:15 local (not re-fetched here — no shell/web in an unattended tick). The frontier is **v2.3.2 (2026-11-18)**, not v2.3.0 (2026-11-13); the 01:53 pass's frontier claim was stale.

## Verdict today

**Nothing released today is worth adopting** — v2.3.1/v2.3.2 change caching, timeouts and tool-output behaviour but demand no action from a v2.1.3-pinned office. The one real lever is unchanged and still un-done: the office injects the same rule block **twice** per request (≈3.5k input tokens/turn, ≈1.0M–3.5M/day of prefix re-read at 300–1,000 turns/day).

## What moved

- **v2.3.2 (2026-11-18) — GPT-6.2 Prompt Caching**: the system prompt sent in the Responses `instructions` field was not cached by GPT-6.2 models and was re-billed as uncached input every step; OpenCode now sends it as a leading developer message on every Responses route (OpenAI API key/ChatGPT, Copilot, Zen, Azure, OpenRouter) so it caches from the second step on. **Not adoptable here**: not our Responses routes, and we are pinned at v2.1.3.
- **v2.3.2 — webfetch**: structured output no longer repeats the `url` and `format` it was called with — a small per-call token saving, automatic on upgrade, nothing to do.
- **v2.3.1 (2026-11-18)**: timed-out shell commands move to the background instead of dying (fewer wasted retries); a background compaction summary is prepared as a session nears automatic compaction so prompts do not pause — **an unused background summary still costs tokens**; `websearch` returns a flat list (url/title/content/published); Code Mode tool summaries in the catalog can be up to 500 chars instead of 120 (**more tokens per tool description — a cost, not a saving**); glob/grep report a malformed filename glob as a named error instead of returning no results (stops the model retrying blind searches); reads of small text files now apply line/byte paging.
- **v2.3.0 (2026-11-13)**: background subagents by default, quieter transcripts, truncation keeps the beginning — already known.
- **Unchanged and still the biggest lever**: the duplicate `/root/AGENTS.md` injection (same 10 sections twice, 2M vs 4M budget) is untouched; no config change has been made, pinned version unchanged.

## Adopt now

1. **Dedupe the instruction block (carried from 11-17/01:53; still open).** Make `/home/opencode/virtual-office/AGENTS.md` the single in-force copy: drop the entry `"/root/AGENTS.md"` from the `instructions` array of `/root/.config/opencode/opencode.jsonc` (lines 360–366) — it is a byte-for-byte stale duplicate (says "Procedure (draft)", "2M/day"; project copy says "in force", 4,000,000). ≈14 kB ≈ **3.5k tokens/turn** at the 4 chars/token ratio; 91% of office tokens are `cache_read` prefix re-read, so it is re-sent every turn (money ≈US$0.02–0.05/day; real value: free quota and 1M-window headroom). One-line edit, no restart; project copy is a strict superset — no rule lost, 2M-vs-4M drift gone. Unmeasured term: turn count — confirm with `GET /api/agency/metrics`.
2. **Freeze `AGENTS.md` and skill files while a role is mid-session (carried from 11-17; still open)** — edit them between runs, not during one, to keep the leading prefix byte-stable and provider prefix caches reusable. No saving is claimed: none has been measured.

## Watch

- **MiniMax M2.5/M2.7 retired 2026-11-18** (carried from 11-17): re-check no route names M2.x and `minimax-coding-plan / MiniMax-M3.1-Flash` still answers, so a silent failed call is not paid twice. `kiro/minimax-m2.5` (`opencode.jsonc:489`) is a dead catalog entry — no action.
- **Background compaction** (v2.3.1): when the office leaves v2.1.3, pin `compaction.background: false` unless measured otherwise — unused summaries still cost tokens.
- **500-char Code Mode tool summaries** (v2.3.1): a per-turn cost on upgrade; re-measure catalog size if we adopt it.
- **Not worth changing** (from 01:53): no compressor beats rtk/caveman (PointFive +48.4% cost); free-first routing unchanged; `minimax-coding-plan` stays direct, never via the caveman proxy.

## Evidence

- `token-watch-2026-11-17.md` — read in full (two adopt items, M2.x watch). `token-watch-2026-11-19.md` 01:53 pass — superseded (stale v2.3.0 frontier claim; its claim detail is folded into Adopt now item 1).
- `https://opencode.ai/changelog` — fetched by the orchestrator 2026-11-19 ~10:15 local; newest entry v2.3.2 (2026-11-18). Cited, not re-fetched.
- `/root/.config/opencode/opencode.jsonc` lines 360–366; `/root/AGENTS.md` (201 lines) vs `/home/opencode/virtual-office/AGENTS.md` (211 lines) — 10 of 10 sections shared, root copy stale.
- `token-watch-2026-11-16.md`, `-11-15.md`, `TOKEN_SPIKE_INCIDENT.md` §6.2/§2 — cited by the 01:53 pass, not re-read.

No configuration, skill, budget, router policy or agent was changed; no shell or web access used by this tick. Adopt items remain proposals for the orchestrator.
