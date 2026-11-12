# Token Optimisation Watch — 2026-11-12

**Office**: Virtual Stockbroker Company  
**Model**: opencode/nemotron-3.5-lightning-free (free tier)

## Findings

No new OpenCode features, caching, compaction, tool-result truncation, or subagent scoping improvements identified that would cut context for our workload.

No new routing, batching or prompt-caching techniques discovered.

No new compression or summarisation tooling found that beats rtk or caveman on our typical workload (sop-consistency 327 lines, business test 156 lines, task board API calls).

**Provider pricing/quota**: No changes detected for the free-model route (`opencode/nemotron-3.5-lightlight-free`). The daily budget of 12M tokens with per-role cap of 1M remains in effect.

**Release notes**: No relevant releases for the models and tools the office depends on (board API, risk-engine.js, strategy.js, business-report.js, agency.js). The opencode free model continues to be the routing path for this tick.

## Summary

No token optimisation found for this tick. The office continues on its current tooling stack with no changes to the free-first routing policy. A valid result for an unattended tick.

**This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.**