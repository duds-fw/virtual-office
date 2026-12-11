# Token optimisation watch — 2026-12-11

<!-- office:board-history-record -->

Task: `task_c6g3pb` (Operations / IT Infrastructure) · one-page daily check.
Scope: proposals only. No changes to opencode.jsonc, agent skill allow-lists, autonomy budget, router policy, or any skill. No follow-up tasks created.

## Findings (watchlist)

1. **opencode-cache-engine (third-party plugin, AlexJoaquimPereira)**
   - Claim: provider-aware prompt-cache optimization/telemetry for OpenCode; classifies families (GPT/Claude/Gemini/DeepSeek/GLM/Grok/MiniMax/Kimi etc.), mutates only where verified, otherwise observe-only. Recent releases v0.4.0–v0.5.8 (2026-10).
   - Source: https://github.com/AlexJoaquimPereira/opencode-cache-engine (releases/tags v0.4.0, v0.5.2, v0.5.6, v0.5.8)
   - Expected token effect: potential reduction in billed input tokens on providers that honor prompt caching (fewer uncached prefix tokens on repeated system/context). Magnitude depends on provider + session shape; passive for some families.
   - Risk: third-party plugin; changes request structure for some providers (must be verified per provider). Could conflict with existing routing/caveman/rtk discipline or break cache assumptions; needs isolated measurement before any adoption.

2. **opencode-live-compact (third-party plugin)**
   - Claim: continuous local context compaction for OpenCode with recoverable originals, no extra model calls for reductions.
   - Source: https://github.com/Haoming9527/opencode-live-compact
   - Expected token effect: lower context window pressure / fewer tokens resent on long sessions; may reduce compaction-induced quality loss vs model-summarized compaction.
   - Risk: third-party; changes what context is kept (correctness risk if wrong content compacted). Must validate recoverability and no-loss on office workloads before adoption.

3. **OpenCode built-in compaction/caching behavior (baseline watch)**
   - Claim: OpenCode compaction is prune-then-summarize (llm-memory-research note) and recent harness notes flag cache/prompt behavior changes across 2.3–2.4 (dev.to changelog digest, 2026-12-03).
   - Source: https://github.com/Lin-Guanguo/llm-memory-research/blob/main/opencode.research.md ; https://dev.to/redreamality_dev/agent-harness-changelogs-tested-8-notes-on-opencode-23-24-claude-code-skill-hooks-pi-17-and-cch
   - Expected token effect: neutral-to-positive if defaults improve caching; negative if a regression causes cache misses (as noted in changelog digest).
   - Risk: version drift; no action without measured before/after on our workload.

## Verdict
Nothing worth adopting this tick. Two third-party compaction/caching plugins worth watching (cache-engine, live-compact) but both require measured validation and would be config changes — not adopted. No pricing/quota change observed in this quick scan.
