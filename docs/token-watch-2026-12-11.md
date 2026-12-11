# Token optimisation watch — 2026-12-11

Daily check for changes that could let the office do the same work for fewer tokens. This is a proposal log only; no config, policy, skill, or budget was changed.

## Findings

### 1. OpenCode compaction is moving toward background / cache-friendly behavior
- **Claim:** OpenCode's compaction path has been getting token-efficiency work: background compaction (so the next turn is not blocked by summary generation), compaction sized from provider-reported token counts, and fixes for cases where prompt/system content was being re-billed as uncached (notably the GPT-6.2 prompt-caching fix noted in v2.3.2 changelog coverage). Community plugins also experiment with "live/local" compaction that trims old tool results without an extra model summarization call.
- **Source:** OpenCode compaction docs (opencode.ai/docs/compaction), OpenCode changelog pages (dev.opencode.ai changelog / v2.3.2 notes), community report "OpenCode 2.3.1 keeps timed-out shell commands running and compacts in the background" (agentradar.cc), community plugin `opencode-live-compact` (github.com/Haoming9527/opencode-live-compact).
- **Expected token effect:** Low-to-medium for this office *if* we were on a recent OpenCode build that includes these fixes. Background compaction reduces wasted wait/redo cycles; cache-friendly compaction/prompt placement reduces uncached input tokens on long sessions.
- **Risk:** Version-specific. This office runs on `opencode-go/iceman-contributor-free` and the harness controls the runtime; adopting a new OpenCode version or a third-party compaction plugin would change runtime behavior and needs validation against the unattended-tick rule (no approvals, no interactive prompts). Plugins that mutate context can also hide evidence.

### 2. Prompt caching economics remain strong, but only where the provider/runtime actually caches
- **Claim:** Across major providers (OpenAI/Anthropic/Google), cached input is commonly priced at ~10% of normal input (90% discount) in 2026, with cache-write surcharges on some tiers (e.g. short/long TTL write multipliers). The break-even depends on reuse; caching can raise cost when prefixes are not reused.
- **Source:** Provider pricing/docs summaries: ngrok "Prompt caching: 10x cheaper LLM tokens, but how?" (ngrok.com/blog/prompt-caching); Technspire "Prompt Caching in 2026" (technspire.com); Flexera "Prompt caching breakdown" (flexera.com/blog/ai/prompt-caching-breakdown); dev.to break-even analysis (jwrkh0943ctrl, 2026). (Secondary summaries; confirm against provider pricing pages before any routing decision.)
- **Expected token effect:** Potentially high in principle, but **near-zero for this office today** because the active model is `opencode-go/iceman-contributor-free` (free tier) and the office already constrains context (rtk, caveman, graph-first). Savings matter only for paid-token routes.
- **Risk:** Cache-write premiums and low prefix reuse can increase cost. Also provider pricing/pages change; any policy change would be a strategic routing decision, not an execution tweak.

### 3. No action worth taking now (for this office's current workload)
- **Claim:** Nothing observed today beats the office's existing low-cost controls (rtk output shrinking, caveman compression, graph-first recall, small delegations, free-first model) enough to justify a change.
- **Source:** Local stack observed in this tick: `/home/opencode/virtual-office/AGENTS.md` (token discipline, graph-first, caveman/rtk rules), tick model `opencode-go/iceman-contributor-free`.
- **Expected token effect:** None (status quo).
- **Risk:** None.

## Bottom line
No change proposed. The only items worth revisiting are (a) confirming the running OpenCode build includes the prompt-cache/compaction fixes when/if the runtime is upgraded, and (b) re-evaluating prompt-cache-aware routing only if the office moves meaningful volume onto paid providers.
