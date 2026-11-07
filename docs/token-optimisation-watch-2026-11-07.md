# Token optimisation watch — 2026-11-07

## Claim

No adoptable finding is verified for 2026-11-07. OpenCode's recent compaction changes (capping the compaction prompt at the model context window, triggering compaction on LiteLLM context-window errors, and preserving more headroom when fitting tool output) are product robustness fixes, not an office adoption or configuration change; their token impact on office traffic is unverified in this report. Gemini API paid pricing for Gemini 4 Argon is scheduled to double from 1 December 2026, but that is a provider pricing event rather than a verified token-saving change, and no routing, budget, or model edit is proposed. The standing baseline remains rtk-wrapped command output plus caveman payload compression and role/subagent scoping.

## Source

OpenCode changelog/release notes and compaction documentation for v2.2.x items (#60660, #60692, #59934; background_compaction, prompt-cache-key reuse); Google Gemini Developer API pricing pages (Gemini 4 Argon paid rates through 30 November 2026 and from 1 December 2026). Local format examples: docs/token-optimisation-watch-2026-10-31.md and docs/token-watch-2026-11-01.md. No configuration, router, budget, or skill files were inspected or changed.

## Expected token effect

No configuration or process change is proposed. Expected additional token saving from this watch: zero tokens. Provider pricing observations do not alter the office's free-first routing or measured rtk/caveman savings.

## Risk

Low. This is a proposal-finding review only; no routing, budget, skill, configuration, or code change was made. If a future claim proposes replacing or extending rtk/caveman, it must demonstrate better measured savings on the same payload.

No adoptable finding verified for 2026-11-07. No follow-up task created.