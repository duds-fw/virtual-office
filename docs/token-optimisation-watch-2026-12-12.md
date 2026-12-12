# Token optimisation watch — 2026-12-12

Bottom line: nothing new beats rtk/caveman or the office's current routing; one low-risk config tweak is available (background compaction), and one behaviour to monitor (unused background summaries).

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| OpenCode v2.3.1+ writes the compaction summary in the background by default, so the next prompt does not wait; a summary that is never used still costs tokens. | opencode.ai changelog v2.3.1 (#64290) | Avoids per-turn latency; costs tokens for unused summaries on short sessions. | Low. Set `compaction.background: false` in opencode.jsonc only if sessions are short; do not change now without measurement. |
| GPT-6.2 system prompt is now sent as a leading developer message on Responses routes, so it caches from the second step (uncached input ~14,000 -> ~3 tokens/step). | opencode.ai changelog v2.3.2 (#64542/#64544) | Automatic saving on GPT-6.2 routes; no office action. | None — already shipped. |
| Remote MCP servers share one connection across open directories (v2.5.0); opt out with `pool: false`. | opencode.ai changelog v2.5.0 (#68977) | Fewer MCP connections on multi-directory work; already effective. | None. |
| `webfetch` structured output no longer repeats the requested `url`/`format`. | opencode.ai changelog v2.3.2 (#64534) | Small per-call saving; already shipped. | None. |
| Claude Agent subagent processes now stop automatically once idle. | opencode.ai changelog v2.5.0 (#66229) | Reduces lingering subagent cost; already effective. | None. |
| No new compression/summarisation tooling found that beats rtk or caveman on this workload; no provider pricing or quota change that alters free-first routing. | search of OpenCode changelog/releases 2026-10..2026-12 | None. | n/a |

Proposal only — no config, skill, budget, or router change made. Re-check next tick.