<!-- office:board-history-record -->
# Token optimisation watch — 2026-12-12

Task: `task_jw6wzr` (Operations / IT Infrastructure) · one-page daily check.
Scope: proposals only. No changes to opencode config, agent skill allow-lists, autonomy budget, router policy, or any skill. No follow-up tasks created. External web/pricing not checked in this no-shell delegation.

## Watchlist (carried, re-checked against repo state)

1. **opencode-cache-engine** (third-party plugin, AlexJoaquimPereira)
   - Claim: provider-aware prompt-cache optimization/telemetry; mutates only where verified, else observe-only.
   - Source: github.com/AlexJoaquimPereira/opencode-cache-engine (releases v0.4.0–v0.5.8, 2026-10).
   - Expected token effect: fewer uncached prefix tokens on providers honoring prompt caching; passive for some families.
   - Risk: third-party request-structure changes; needs isolated measurement before adoption.

2. **opencode-live-compact** (third-party plugin)
   - Claim: continuous local context compaction with recoverable originals; no extra model calls.
   - Source: github.com/Haoming9527/opencode-live-compact
   - Expected token effect: lower context pressure / fewer tokens resent on long sessions.
   - Risk: third-party compaction correctness; validate recoverability on office workloads first.

3. **OpenCode built-in compaction/caching** (baseline)
   - Claim: prune-then-summarize compaction; cache/prompt behavior drift across 2.3–2.4 noted in changelog digest.
   - Source: Lin-Guanguo/llm-memory-research opencode.research.md; dev.to redreamality_dev digest (2026-12-03).
   - Expected token effect: neutral-to-positive if defaults improve; negative on cache-miss regression.
   - Risk: version drift; no action without measured before/after.

4. **Routing/batching/prompt-caching** (config/model-policy.json)
   - Claim: preferred model list unchanged; no routing change observed in repo.
   - Source: /home/opencode/virtual-office/config/model-policy.json
   - Expected token effect: none this tick.
   - Risk: n/a — watch only.

5. **Compression tooling vs rtk/caveman** (AGENTS.md discipline)
   - Claim: rtk + caveman remain the office's compression layer; no new tooling observed.
   - Source: /home/opencode/virtual-office/AGENTS.md (Token discipline).
   - Expected token effect: none this tick.
   - Risk: n/a — watch only.

6. **Provider pricing/quota changes**
   - Claim: none verified in this delegation (no external check).
   - Source: none checked.
   - Expected token effect: unknown.
   - Risk: deferred.

7. **Release notes for models/tools in use**
   - Claim: none verified in this delegation (no external check).
   - Source: none checked.
   - Expected token effect: unknown.
   - Risk: deferred.

No verified adoptable change found today; external release/pricing check deferred.
No config, skill, budget, or router changes proposed.
