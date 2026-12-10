# Token Optimisation Watch — 2026-12-10

**Task:** `task_vmu7gx` (Operations / proj_3u0ejx) · daily watch `token-watch:2026-12-10`
**Scope:** same-work-for-fewer-tokens, read-only check against repo evidence on 2026-12-10.
**Method:** file reads only (`docs/token-watch-2026-12-09.md` for format/baseline, `AGENTS.md` token discipline, tick prompt rules in force). No shell commands for external lookup, no config/policy/skill changes.

## 1. Current levers in use (no regression observed)

- rtk wrappers mandated (`rtk read/grep/ls/git/diff/json/tree/wc`) per AGENTS/tick prompt.
- caveman bulk-payload compression mandated (`caveman_compress` / `caveman_toon_encode`, recover via `caveman_retrieve`); zero records treated as unused lever.
- Budget caps: 48,000,000 total/day; 4,000,000 per role (orchestrator_lead uncapped); over-budget roles refused until next local day.
- Scoping: graphify-first (`graphify update .` when stale), no re-reads, exact-file/expected-size subagent briefs, max 3 subagent calls/tick, outcome-only checkpoints, free-first routing (`config/model-policy.json`).
- Delegation rule: specialists use file tools only (no shell) to avoid unattended approval stalls.

## 2. What was checked

- Prior watch `docs/token-watch-2026-12-09.md`: recommendations unchanged (no code/policy/budget/router/skill change; capture non-zero caveman/rtk evidence on next bulky-output tick).
- Repo state (local `feat/skill-integration`, clean at `5a23d26`): no new commit touching token policy, router, opencode.jsonc, skill allow-lists, autonomy budget, or skills since 2026-12-09 watch context.
- In-force tick prompt (this run): still enforces graphify-first, rtk, caveman, bounded delegations, deferral when delegation cost exceeds value, max 3 subagent calls.
- No in-repo evidence of provider pricing/quota/rate-limit change observed during this tick.

## 3. Findings / opportunities (concrete, small)

| Area | Finding | Action | Impact |
|---|---|---|---|
| Caveman adoption evidence | Zero-record risk still called out by AGENTS; no runtime `caveman_stats`/CCR snapshot captured this tick (no shell/external probe). | On the next tick that compresses a real bulky payload, record non-zero caveman/rtk evidence in the next watch. | Medium — confirms compression lever is actually saving context. |
| Subagent fan-out | Fan-out remains the main spend risk; max-3 cap and bounded briefs are in force. | Keep max-3 calls and exact-file + expected-output-size briefs; no "investigate codebase" delegations. | High — prevents runaway token burn. |
| Graphify freshness | `graphify update .` is the no-API-key refresh path; full `graphify . --update` needs key. | Refresh incrementally when `graphify-out/graph.json` is >1 day old before large reads. | Medium — avoids redundant file reads. |
| Routing/policy | No repo-evidenced OpenCode/provider/routing change warranting action. | Re-check only on observed routing failure/quota error; capture the error before proposing change. | Low today. |
| Office checks (context) | `office_checks` red items reported by board are unrelated test-harness failures, not token-policy signals. | Do not treat as token-optimisation action; handle under their owning defects. | None for token spend. |

## 4. Recommendation

- No code, config, policy, budget, router, or skill change warranted today.
- Keep existing levers: rtk, caveman, graphify-first, scoped delegations, free-first routing, period-correct savings reporting.
- Single small follow-up: capture non-zero caveman/rtk savings evidence on the next bulky-output tick.

## 5. Limits

- No shell/runtime stats captured (`caveman_stats`, `rtk gain`, live provider quotas) and no external lookup.
- Upstream OpenCode/model/provider changes may exist but are unconfirmed by repo/runtime evidence.
- Findings mean "no new repo-evidenced change worth adopting now", not proof of no upstream change.

## Verdict

Nothing worth adopting today. Next action: record non-zero caveman/rtk savings evidence on the next bulky-output tick; otherwise repeat this watch tomorrow.
