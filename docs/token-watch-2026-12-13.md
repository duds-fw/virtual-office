# Token Optimisation Watch — 2026-12-13

Daily scan for changes that could let the office do the same work for fewer tokens. Proposal-only: no config, policy, skill, or budget change made.

## New OpenCode/context features to watch

- **OpenCode compaction/cache work (standing item).** Background compaction, provider-reported token sizing, and cache-friendly prompt placement are the relevant levers; cache-miss fixes matter most on long multi-turn sessions. Version-specific — needs validation against the unattended-tick rule before any runtime upgrade.
- **Caveman 5 "Trim 2" input filtering (standing item).** Input-side filtering of tool output before the model sees it; reported strong cuts on noisy logs, weaker on templated logs and full-file review. Overlaps with the office's existing rtk/caveman controls. Pre-release pieces (Blocks) are unsandboxed; adoption would touch skill allow-list/proxy config — out of scope for this watch.
- **Third-party context pruners (still experimental).** Community plugins trim old tool results locally without an extra summarization call. Context mutation can hide evidence and break the unattended tick; none adopted.

## Routing/caching/compression techniques

- **Prompt caching economics.** Cached input commonly ~10% of normal input across major providers; cache-write surcharges and low prefix reuse can raise cost. Break-even depends on reuse; verify against provider pricing pages before any routing decision.
- **Compression already in place.** rtk output shrinking, caveman compression, graph-first recall, bounded delegations, and free-first model routing (`opencode-go`) remain the office's standing controls; nothing observed beats them for the current workload.
- **Paid-route pricing moved against us.** OpenAI/Anthropic/Google price shifts matter only if meaningful volume leaves the free tier; no effect today.

## Actionable for this office (max 3 bullets)

- No change today. Standing controls (rtk, caveman, graph-first, bounded delegations, free-first routing) remain the right baseline.
- Revisit Caveman 5 Trim 2 only as a proposal/evaluation against the office's actual tool-output mix, noting telemetry and cloud-router data tradeoffs; do not adopt yet.
- Confirm the running OpenCode build includes prompt-cache/compaction fixes whenever the runtime is next upgraded; re-evaluate paid-route economics only if volume moves off the free tier.

If nothing clearly new/actionable appears, that is the honest result: no follow-up tasks created.