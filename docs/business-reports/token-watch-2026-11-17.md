# Token Optimisation Watch — 2026-11-17

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config changes. Web access: one fetch of opencode.ai/changelog.

**Verdict today**: no change — the upstream frontier is still OpenCode v2.3.0 (2026-11-13); today's only cheap lever is inside the office's own prompt text, not in a release.

## What moved

- **Nothing new upstream.** The changelog's newest entry is still v2.3.0 (2026-11-13), now four days old: no new context-cutting, routing/batching/prompt-caching or compression change since yesterday's watch. Already-documented items are not restated — repeating them would pad the report without moving the office.
- **Verified today (not new, but not yet booked): the same instruction block is injected twice per turn.** `/root/AGENTS.md` and `/home/opencode/virtual-office/AGENTS.md` both carry the identical 10 sections — the first eight match heading-for-heading at the same line numbers (1–113) — so every role pays for the same rules twice in every request. They also disagree on the per-role daily budget (2M vs 4M), which is drift a second copy invites.

## Adopt now

1. **Make `/home/opencode/virtual-office/AGENTS.md` the single in-force copy**; cut `/root/AGENTS.md` back to the global-only rules it actually adds (token economy, git, safety) and let the project file own the office rules. No upgrade, no restart, and it applies to every role's every turn; it also ends the 2M-vs-4M budget drift between the two copies.
2. **Freeze `AGENTS.md` and skill files while a role is mid-session** — edit them between runs, not during one. Keeps the leading prefix byte-stable across a session's turns, which is the precondition for any provider-side prefix cache being reusable. No saving is claimed: none has been measured here.

## Watch

- **MiniMax M2.5/M2.7 retire tomorrow, 2026-11-18.** The 2026-11-15 check found nothing routing to M2.x and the live small model is `minimax-coding-plan / MiniMax-M3.1-Flash`; re-check after the retirement that no route names M2.x and that the small-model route still answers, so a silent failed call does not get paid for twice.

## Evidence

- `/home/stocks/virtual-office/docs/business-reports/token-watch-2026-11-16.md` — read in full (open items, format).
- `/home/stocks/virtual-office/docs/business-reports/token-watch-2026-11-15.md` — read in full (cited by 11-16 for the v2.1.3 pin and the M2.x carry).
- `/root/AGENTS.md` and `/home/opencode/virtual-office/AGENTS.md` — section headings compared (10 of 10 shared).
- `https://opencode.ai/changelog` — fetched 2026-11-17; newest entry v2.3.0, dated 2026-11-13.
- `token-watch-2026-11-14.md`, `-11-13.md` — grep-matched only, not read in full (compaction/cache history).

No configuration, skill, budget, router policy or agent was changed. The two adopt items are proposals for the orchestrator.

*This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.*
