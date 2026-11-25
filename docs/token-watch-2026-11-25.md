# Token optimisation watch — 2026-11-25

## Method and scope
This run checks whether anything newly available would let the office do the same
work for fewer tokens. Inputs were limited to local files: the prior watch
(`docs/token-watch-2026-11-24.md`), the office instructions in force, and this
tick's board summary. No external source — changelog, provider pricing page,
release notes or issue tracker — was reachable in this run, so no new claim could
be independently verified. Findings are proposals only; none was applied.

## Result
Nothing worth adopting appeared. There is no verifiable source in the provided
files for a new context-cutting feature, a routing/batching or prompt-caching
technique, a compression tool that beats rtk or caveman on this workload, or a
provider price/quota/rate-limit change that would alter the free-first routing
policy. No new finding is proposed.

The board reports `token_budget_spent_today = 0` against a 12,000,000-token daily
budget and a 1,000,000-token per-role budget, so no spend or quota pressure
exists to justify a speculative change.

## Baseline confirmed (unchanged)
Graph-first recall via `graphify query` against `graphify-out/graph.json`,
refreshed incrementally with `graphify update .` when stale; rtk wrappers
(`read`, `grep`, `ls`, `find`, `git`, `diff`, `json`, `tree`, `wc`) over raw
commands; filter structured output at source (`jq`, `python3 -c`, `grep -m`,
`head`); bulky payloads through `caveman_compress` / `caveman_toon_encode`,
recovered with `caveman_retrieve`; never cat a large file; do not re-read; report
outcomes, not payloads; browser verification through the playwright MCP server
for client-visible changes. This tick used all of these and found no cheaper
path evidenced in the available files.

## Prior findings — historical, not re-adopted
The 2026-10-26 watch recorded three items (OpenCode 2 background compaction
reusing prompt cache; per-agent compaction config for explore agents; clearer
reporting of truncated turns). All were proposals with stated risks, and none
was re-verified this run. They are prior record, not new findings, and carry no
action here.

## Pricing / routing
No price, quota or rate-limit change appears in the provided files. The D11
free-first policy and the paid-token budget stand as written; no change is
proposed.

No file other than this report was touched: `opencode.jsonc`, agent skill
allow-lists, autonomy budget, router policy and all skills are unchanged. No
follow-up tasks were created.
