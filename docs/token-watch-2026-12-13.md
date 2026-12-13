# Token optimisation watch — 2026-12-13

<!-- office:board-history-record -->

**Task:** task_i9vzw4 (Operations / iti)  
**Scope:** daily scan for token-saving changes; proposal only (no config/skill/router/budget changes).

## Findings (claim / source / expected token effect / risk)

### 1. Caveman 5 (v5.1) — input-side filtering now beats output-side voice
- **Claim:** Caveman 5 shifts from shortening replies to filtering tool output before the model sees it. "Trim 2" is a 3.6 MB local decision-tree model that keeps only lines relevant to the question (byte-identical, recoverable), cutting a 404-line/10,600-token log to 216 tokens in the published example; a 32-task benchmark on Claude Sonnet 5.5 reports 42.9% lower total session cost (16.3% fewer input tokens, 57.2% fewer cache writes). Also adds an auto model router (~46% of Opus cost at near-identical solve rate, preliminary) and "Blocks" (cached scripts; 76 vs 10,561 tokens for a test summary). Supports OpenCode.
- **Source:** mindstudio.ai/blog/caveman-5-token-saving-skill (Dec 2, 2026); caveman docs (JuliusBrussee/caveman).
- **Expected token effect:** Potentially high on noisy tool output (logs, test runs, large files) — the office's main remaining input cost after rtk/caveman/graph-first. Concentrates where lines differ; loses on highly templated logs (old compressor wins) and on full-file review (+2.5%).
- **Risk:** Medium. Default telemetry (commands, token counts, OS, IP; disable available). Auto router is cloud-based and sends request/conversation parts (data-handling tradeoff on free tier). Blocks is pre-release, Python-only, unsandboxed, and sometimes loses (grep Block 489 vs 250 tokens). Adoption would touch the skill allow-list / proxy config — out of scope for this watch; propose evaluation before any change.

### 2. OpenCode v2.5.0/v2.5.1 — cache-preserving compaction and recovery
- **Claim:** Recent OpenCode releases add token-relevant behavior: reverts/forks start from instruction state at their boundary so a revert keeps its prompt cache (v2.5.0); Copilot `user_request_timeout` is treated as "request too large" so compaction shrinks it instead of retrying (v2.5.0); sessions auto-recover from provider media-count/payload-too-large rejections by trimming older inline media before falling back to compaction (v2.4.6); compaction size estimates updated for audio/video (v2.4.6). Also Code Mode execute description shortened to fit under 2048 chars (v2.5.0).
- **Source:** releasebot.io/updates/sst/opencode (v2.4.6, v2.5.0, v2.5.1 notes, Dec 8–11, 2026).
- **Expected token effect:** Low-to-medium: fewer retried oversized requests and less re-billed context on reverts; mostly matters on long, multi-turn sessions with media or reverts.
- **Risk:** Version-specific; this office's runtime/harness pins the OpenCode build. Adopting requires validation against the unattended-tick rule (no approvals, no interactive prompts). No action taken.

### 3. Provider pricing moved against paid routes
- **Claim:** OpenAI doubled GPT-5.5 input ($2.50→$5.00/1M) and output ($15→$30/1M); Anthropic cache reads run 0.1x–0.025x base input with cache writes at 1.25x (1h tier 2x); Google bills explicit Gemini caches hourly ($0.50/M tokens/hour through Dec 31, 2026). Free-first routing is unaffected; paid-route economics shifted.
- **Source:** dev.to/metechtech (Dec 12, 2026); spheron.network (Dec 1, 2026); dev.to/signalsilicon (Dec 5, 2026).
- **Expected token effect:** None for this office today (active model is the free `opencode-go` tier; office already constrains context). Matters only if meaningful volume moves onto paid providers.
- **Risk:** Low for current workload. Any routing change is a strategic decision, not an execution tweak; confirm against provider pricing pages before acting.

### 4. Third-party context pruners (still experimental)
- **Claim:** Community plugins (`opencode-live-compact`, `opencode-magic-context`, `opencode-dynamic-context-pruning`) trim old tool results locally without an extra summarization model call and are cache-aware. Caveman 5's Trim 2 now competes in the same space.
- **Source:** github.com/Haoming9527/opencode-live-compact; github.com/yurkoivan/opencode-magic-context; github.com/Tarquinen/opencode-dynamic-context-pruning.
- **Expected token effect:** Medium in principle; overlaps with Caveman 5 and the office's existing rtk/caveman controls.
- **Risk:** Medium-high. Third-party context mutation can hide evidence and break the unattended tick; none are adopted.

## Recommendation
No changes today. Revisit Caveman 5's Trim 2 as a candidate to evaluate (proposal only) against the office's actual tool-output mix before any skill/proxy/config change; note the telemetry and cloud-router data tradeoffs. Confirm the running OpenCode build includes the v2.5.0 cache-preservation fixes if/when the runtime is upgraded. Re-evaluate paid-route economics only if volume moves off the free tier.