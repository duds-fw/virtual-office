# Token watch — 2026-10-26

Scope: token-saving features, pricing, and model changes that appeared between the
2026-10-25 watch and today. Sources checked: OpenCode changelog, OpenAI API
changelog, Anthropic platform/Claude Code release notes, MiniMax release notes,
and OpenCode Go/model data pages.

## Bottom line
No office-facing configuration change is recommended from this window. The only
new item is a Claude Code compaction fix dated 2026-10-25 with low risk; every
pricing/model headline already in flight is unchanged since 2026-10-25. Office
cost control should stay on the current free-first router and MiniMax fallback.

## Findings

| Item (date) | Source | Expected effect | Risk | Recommendation |
|---|---|---|---|---|
| Claude Code 2.1.310 compaction after "Prompt is too long" (2026-10-25) | Anthropic Claude Code changelog, fetched via releasebot.io | Fewer repeated oversized requests on long dense sessions (base64/SVG) | Compacts less; lower than repeated-failure token cost | Adopt where Claude Code is used; no office code or config change |
| Claude Code 2.1.310 non-interactive memory in compaction (2026-10-25) | Same | Lower transcript memory during `-p`/SDK compaction of large transcripts | Minimal; internal optimization | Adopt if upgrading that CLI; defer office work |
| OpenCode v2.1.4 background compaction, shorten older tool output first (2026-10-23) | opencode.ai/changelog | Faster compaction and less useful-history loss; summaries cost tokens if unused | New config surface; unused summaries spend tokens | Defer adoption of `experimental.background_compaction` until measured |
| OpenAI 12-hour prompt caching (2026-10-20) | OpenAI API changelog | Reuse context across hourly workflows | 2.5x write price; not an office path today | Defer; office does not call OpenAI directly |
| Anthropic unified Enterprise note: Opus 5.5 / Sonnet 5.5 40%/30% cheaper (2026-10-23) | claude.com resource article | Lower Anthropic cost where used | No office Anthropic route; migration only | Defer; no budget or router change |
| MiniMax M3.1 Flash remains office fallback at $0.15/$0.60/MTok cached (M3.1 Flash, 2026-10-19) | minimax.io pricing/blog | Office paid route already uses cheaper Flash model | Fixed capacity/rate limits; provider dependency | No change; continue monitoring MiniMax quota handling |

## Ruled out this window
- No OpenCode release newer than v2.1.4 (2026-10-23) was found.
- No MiniMax pricing or model change dated after 2026-10-25 was found.
- No OpenAI pricing or API change dated after 2026-10-22 was found.
- Anthropic platform changes dated 2026-10-20/10-22 (tag API, user profiles, Google Cloud) are not token-saving and do not affect office cost.

## Guardrails
This is a proposal, not a change. It does not modify `opencode.jsonc`, skill allow-lists, the autonomy budget, `model-router.js` (or any router code), or any skill, and it creates no follow-up tasks.
