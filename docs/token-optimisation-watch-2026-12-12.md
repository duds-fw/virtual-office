# Token optimisation watch — 2026-12-12

**Task:** `task_mgs9f8` · Operations / `it_infrastructure` (owner `iti`)  
**Scope:** daily watch for ways the office can do the same work for fewer tokens. Evidence is repo-local only (no external lookup, no config/policy/skill/budget changes).

## Budget snapshot (tick data)

- Daily office budget: 12,000,000 tokens (`server.js` `OFFICE_DAILY_TOKEN_BUDGET`, default). Per-role budget: 4,000,000 (`agency.js` `ROLE_TOKEN_BUDGET`); `orchestrator_lead` uncapped (`UNLIMITED_TOKEN_ROLES`).
- Spent today (tick): 18,022 (0%). Per-role: `orchestrator_lead` 18,022 (uncapped). No role exhausted.

## Findings (claim / source / expected token effect / risk)

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| No new in-repo lever beats the current stack (rtk wrappers, caveman compress/TOON, graphify-first reads, scoped delegations, free-first routing) for this workload. | `AGENTS.md` token discipline; `config/model-policy.json` prefer list (free/flash-first); `token-savings.js` (RTK + caveman period/all-time accounting); `agency.js` role budgets. | Neutral (no change). Avoids regression from churn. | Low. Risk is opportunity cost only: a real upstream gain could be missed until the next watch. |
| Prompt/context caching or compaction at the OpenCode/provider layer would cut repeat-context cost, but no repo evidence shows it is enabled or available in this deployment. | Not verifiable from repo state alone; `config/model-policy.json` shows model routing only, no caching knob. | Potentially high on repeated ticks (same instructions/context resent) if/when supported. | Medium: enabling without measurement can hide cache misses or stale context; needs a measured before/after. Proposal only — no change. |

## Result

No new change worth adopting today based on repo evidence. The existing levers are in place and budget headroom is ample (11,981,978 tokens remaining).

## Limits

- No shell/runtime stats captured; no external release-note lookup. Findings are "no repo-evidenced change", not proof nothing changed upstream.
- No config, policy, skill, router, autonomy budget, or agent allow-list touched. No follow-up tasks created.
