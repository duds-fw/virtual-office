<!-- office:board-history-record -->
# Token Optimisation Watch — 2026-12-09

**Task:** `task_vvpplg` (Operations / proj_3u0ejx) · daily watch `token-watch:2026-12-09`
**Scope:** same-work-for-fewer-tokens, read-only check against repo evidence on 2026-12-09.
**Method:** file reads only (`AGENTS.md` token discipline section, `server.js` tick prompt, `token-savings.js`, `config/model-policy.json`, prior watch `docs/token-watch-2026-12-08.md`). No shell commands, no external lookup.

## 1. Current levers in use (no regression observed)

- rtk wrappers mandated in `AGENTS.md` and the tick prompt (`rtk read/grep/ls/git/diff/json/tree/wc`); `token-savings.js` reads RTK gain per local day and keeps all-time context separate.
- caveman bulk-payload compression mandated (`caveman_compress` / `caveman_toon_encode`, recover via `caveman_retrieve`); `token-savings.js` reads `/root/.caveman/ccr.db`.
- Budget caps: 4,000,000 tokens/day total, 4,000,000 per role (orchestrator lead uncapped); over-budget roles refused until next local day (`AGENTS.md`, `server.js` token budget lines).
- Scoping: graphify-first reads, no re-reads, scoped subagent briefs, max-3 subagent calls, outcome-only checkpoints, free-first model routing (`config/model-policy.json`).
- Period-correct savings reporting implemented in `token-savings.js` (silent zero avoided).

## 2. What was checked

- `AGENTS.md` token discipline section: unchanged in substance; rtk/caveman/graphify/scoping rules still present.
- `server.js` tick prompt: TOKEN DISCIPLINE block still enforces rtk, graphify-first, caveman, scoped delegations, deferral of costly work (lines 1393-1400).
- `config/model-policy.json`: free-first prefer order unchanged (free/flash tiers first, paid/stronger tiers last).
- `token-savings.js`: still reports RTK and Caveman separately, period-scoped to the local day; no new errors observed in source.
- Prior watch `docs/token-watch-2026-12-08.md`: no adoption-worthy item beyond confirming non-zero caveman/rtk savings evidence on the next bulky-output tick.
- No commits touching `server.js`/`token-savings.js` since the 2026-12-08 watch commit (git log check).

## 3. Findings / opportunities (concrete, small)

| Area | Finding | Action | Impact |
|---|---|---|---|
| Caveman adoption evidence | `AGENTS.md` treats zero `caveman_stats`/CCR records as a process defect; no runtime stats snapshot captured this tick (no shell). | On the next tick that compresses a real payload, confirm non-zero caveman records and log evidence in the next watch. | Medium — prevents silent full-payload context loads. |
| Subagent fan-out | Background subagent fan-out risk remains; tick prompt already caps delegations. | Keep enforcing max-3 calls and exact-file/size briefs. | High — prevents runaway spend. |
| Graphify freshness | Incremental `graphify update .` is the no-API-key refresh path. | Refresh when `graphify-out/graph.json` is older than one day before large reads. | Medium — avoids re-reading the codebase. |
| Routing/policy | No in-repo evidence of pricing/quota/rate-limit change. | Re-check only on observed routing failure/quota error; record the error first. | Low today. |
| Savings reporting | `token-savings.js` period-scoping intact; no silent-zero regression seen in source. | None; continue period-correct reporting. | Low. |

## 4. Recommendation

- No code, policy, budget, router, or skill change warranted today.
- Keep existing levers: rtk, caveman, graphify-first, scoped delegations, free-first routing, period-correct savings reporting.
- Single small follow-up: capture non-zero caveman/rtk savings evidence on the next bulky-output tick.

## 5. Limits

- No shell commands run; no runtime stats captured (`caveman_stats`, `rtk gain`, OpenCode version).
- No external lookup; upstream changes may exist but are unconfirmed.
- Findings are "no new repo-evidenced change", not proof of no upstream change.

## Verdict

No change needed today. Next action: record non-zero caveman/rtk savings evidence on the next bulky-output tick; otherwise repeat this watch tomorrow.