# Token optimisation watch — 2026-12-04

Compiled on 2026-12-06 for the 2026-12-04 slot. Reuses the 2026-12-02 findings and carried items rather than re-deriving them; no new evidence was available this tick.

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools only. No shell, no config change, no skill change, no allow-list / budget / router-policy edit, no follow-up task. One file written.

## Result

No new adoptable finding this tick. Local ceiling still v2.3.0 (`CHANGELOG.md:5`); caveman modules all at `bin-v4.0.1` (`modules.lock.json`, asked == installed); compaction block still has no `background` key (`opencode.jsonc:404-410`); no pricing, quota or rate-limit change observed. Nothing in the 2026-12-04 window beats the carried items below on this workload at acceptable risk.

## Carried (not new) — still open

**Claim**: background compaction is unpinned. v2.3.1 (2026-11-18) writes the near-compaction summary in the background by default, and "a background summary that ends up unused still costs tokens" (#64290). The office config sets only `auto`, `keep.tokens` 30000, `buffer` 20000 — no `background` key. Proposal: add `"background": false` to the compaction block (one line), unapplied.
- *Source*: `opencode.jsonc:404-410`; upstream v2.3.1 #64290; carried at `token-watch-2026-12-02.md` (claim 1).
- *Expected token effect*: one summary written but never consumed per compaction event — a few thousand tokens each. Concentrates on the short-window free routes, not the 1M-window default. Not bookable offline: `/home/stocks/state/usage.json` carries no token counter; the instrument is the ledger `GET /api/agency/savings`.
- *Risk*: low; latency for tokens. On a pre-v2.3.1 binary the key is ignored, not fatal, and buys nothing. Proposal only.

**Claim**: version gap. Local ceiling v2.3.0 (2026-11-13) vs upstream v2.4.5 (2026-12-04) — seven releases behind. v2.4.1 makes `keep.tokens` real (#65768) and drops post-compaction cache cost (#65788); v2.4.2 removed ~700 tokens/request of Code Mode definitions (#66465); v2.4.3 capped `grep` at 50 KB (#66927); v2.4.4 keeps both ends of truncated shell output (#67159/#67421/#67666) and fixes Anthropic-fallback/compaction token counts (#67833).
- *Source*: `CHANGELOG.md:5`; `opencode.ai/changelog/v2.4.4` (2026-12-04), `v2.4.5` (2026-12-03); carried at `token-watch-2026-12-02.md` (claims 2–3).
- *Expected token effect*: ~700 tokens/request from v2.4.2 alone; v2.4.1 makes the configured 30k keep real; claim 3 makes fallback/compaction turns countable (precondition for measuring claim 1). Not bookable from local files.
- *Risk*: medium — wider blast radius than a config line; one attended step, `opencode --version` before and after.

## Baseline confirmed (unchanged)

Graph-first recall via `graphify query`; rtk wrappers over raw commands; filter at source (`jq`, `python3 -c`, `grep -m`, `head`); bulky payloads through `caveman_compress` / `caveman_toon_encode`, recovered with `caveman_retrieve`; no re-reading; outcomes, not payloads; playwright MCP verification for client-visible changes. D11 free-first policy and the paid-token budget stand. These remain the cheapest known path; this watch changes none of them.

## Pricing / routing

No price, quota or rate-limit change observed. Free-first routing unchanged.

No file other than this report was touched: `opencode.jsonc`, agent skill allow-lists, autonomy budget, router policy and all skills are unchanged. No follow-up tasks were created.