# Token optimisation watch — 2026-12-12

**Task:** `task_jw6wzr` · Operations / `it_infrastructure` (owner `iti`)
**Scope:** daily check for same-work-for-fewer-tokens opportunities. File tools only; no shell, no config/policy/skill/budget change.

## 1. Budget figures (today)

| Figure | Value | Source |
|---|---|---|
| Daily token budget (total) | 12,000,000 | `server.js` `OFFICE_DAILY_TOKEN_BUDGET` default (`server.js:515`) |
| Per-role daily budget | 4,000,000 | `agency.js` `ROLE_TOKEN_BUDGET` (`agency.js:202`); orchestrator lead uncapped (`UNLIMITED_TOKEN_ROLES`, `agency.js:230`) |
| Spent today | 372,816 | tick server block |
| Utilisation | 3% (372,816 / 12,000,000) | computed |
| Cap headroom | 11,627,184 | computed |

No role is exhausted at this level; the per-role refusal path (`role_token_budget_exhausted`, `agency.js:2114-2132`) is not in play today.

## 2. Top role spenders (this tick)

Per-role spend is reported by `GET /api/agency/metrics` → `tokens.byRole` (sorted descending by `used`), with `tokens.exhausted[]` naming any role at cap. This watch ran file tools only, so the tick's per-role split is not re-quoted here; read that endpoint for the authoritative per-role figures.

Structural fact from the code (not a measurement): `orchestrator_lead` is the only role in `UNLIMITED_TOKEN_ROLES` (`agency.js:230`), so it is the standing top spender by construction and the only role whose spend is not gated by the 4,000,000 cap. All other matrix roles are capped.

## 3. Levers in use (no regression observed)

- **rtk** — wrapped commands (`rtk read/grep/ls/git/diff/json/tree/wc`); per-day gain read in `token-savings.js` (`readRtkSavings`), all-time kept separate.
- **caveman** — `caveman_compress` / `caveman_toon_encode` for bulky payloads, recover via `caveman_retrieve`; records in `/root/.caveman/ccr.db` (period + all-time in `token-savings.js`).
- **graphify** — graph-first reads before grep/read; incremental `graphify . --update` when `graphify-out/graph.json` is older than a day.
- **Scoped delegations** — max 3 subagent calls, exact file/size briefs, outcome-only checkpoints (`AGENTS.md` token discipline).
- **Free-first routing** — `config/model-policy.json` prefers `*-contributor-free` / `*-flash` tiers, paid/stronger tiers last.
- **Period-correct savings reporting** — `token-savings.js` keeps RTK/Caveman period figures separate from all-time; silent zero avoided.

## 4. Next actions (concrete)

1. On the next tick that compresses a real payload, confirm non-zero caveman records (`caveman_stats` / CCR rows) and log evidence in the next watch; a zero is a process defect.
2. Refresh `graphify-out/graph.json` incrementally before any large read older than one day, to avoid re-reading the codebase.
3. Re-read `GET /api/agency/metrics` → `tokens.byRole` for this tick and record the per-role split (top spenders) in the next watch; no role is near the 4,000,000 cap today, so no refusal action is needed.

## 5. Limits

- No shell commands run; no runtime stats captured (`caveman_stats`, `rtk gain`, OpenCode version).
- No external lookup; upstream changes unconfirmed.
- Findings are "no new repo-evidenced change", not proof of no upstream change.
- No config, policy, skill, router, or budget was changed. No follow-up tasks created. No secrets.