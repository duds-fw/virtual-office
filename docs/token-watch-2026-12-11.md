# Token Optimisation Watch — 2026-12-11

**Task:** `task_c6g3pb` (Operations) · daily watch `token-watch:2026-12-11`
**Scope:** same-work-for-fewer-tokens; read-only repo check on 2026-12-11.
**Method:** read/glob only; no shell commands, no external lookup, no config/policy/skill changes.

## 1. Levers in use (no regression observed)
- rtk wrappers (`rtk read/grep/ls/git/diff/json/tree/wc`) mandated in AGENTS.md and tick prompt.
- caveman bulk-payload compression (`caveman_compress`/`caveman_toon_encode`, recover via `caveman_retrieve`); zero records treated as unused lever.
- Budget caps: 48,000,000 tokens/day total; 4,000,000 per role (orchestrator_lead uncapped); over-budget roles refused until next local day.
- Scoping: graphify-first reads, no re-reads, exact-file/expected-size subagent briefs, max 3 subagent calls/tick, outcome-only checkpoints.
- Free-first routing per `config/model-policy.json` (free/flash tiers first, paid/stronger last).

## 2. What was checked
- Prior watch `docs/token-watch-2026-12-10.md`: recommendation unchanged; no adoptable change recorded.
- No new repo evidence of provider pricing/quota/rate-limit or routing change.
- `opencode.jsonc` is not present in this repo (only `.opencode/agents/`); model/routing names taken from `config/model-policy.json` only.

## 3. Findings by requested area
| Area | Status | Notes |
|---|---|---|
| OpenCode context features (caching/compaction/truncation/subagent scoping) | Not verified externally this tick | No external release notes fetched; installed client version not re-checked (no shell). |
| Routing/batching/prompt-caching techniques | No change warranted | Free-first order unchanged; no batching or prompt-caching lever added in-repo. |
| Compression/summarisation vs rtk/caveman | No change | rtk + caveman remain the mandated pair; caveman adoption evidence still pending (zero-record risk). |
| Provider pricing/quota/rate-limits affecting free-first routing | No in-repo evidence of change | Re-check only on observed routing/quota failure; capture the error before proposing change. |
| Release notes for models/tools the office depends on | Not verified externally this tick | No confirmed adoptable change. |

## 4. Recommendation
- No code, config, policy, budget, router, or skill change warranted today.
- Keep existing levers: rtk, caveman, graphify-first, scoped delegations, free-first routing, period-correct savings reporting.
- Single small follow-up: capture non-zero caveman/rtk savings evidence on the next bulky-output tick.

## 5. Limits
- No shell, no external lookup, no runtime stats (`caveman_stats`, `rtk gain`, live quotas) captured.
- Upstream OpenCode/model/provider changes may exist but are unconfirmed this tick.
- Findings mean "no new repo-evidenced change worth adopting now", not proof of no upstream change.

## Verdict
Nothing worth adopting today. Not verified externally this tick; no confirmed adoptable change.