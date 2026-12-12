# Token optimisation watch — 2026-12-12

Task: `task_jw6wzr` (Operations, iti/devops) — daily token-optimisation watch.

## Scope checked

- OpenCode features for context reduction (caching, compaction, tool-result truncation, subagent scoping).
- Routing/batching/prompt-caching techniques.
- Compression/summarisation tooling vs rtk/caveman on office workload.
- Provider pricing/quota/rate-limit changes affecting free-first routing.
- Release notes for models/tools the office already depends on.

## Findings

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| No new adoptable change verified in this tick. | This tick had no external release-note/web evidence beyond the repo's existing toolchain; existing controls already in use: rtk wrappers, caveman compress/TOON, per-role budgets, subagent scoping, graphify query-first. | n/a | n/a |

## Result

Nothing worth adopting appeared (no verified new change with evidence in this tick). That is a valid result.

## Rules honoured

- Proposal only; no changes made to `opencode.jsonc`, agent skill allow-lists, autonomy budget, router policy, or any skill.
- No follow-up tasks created.
