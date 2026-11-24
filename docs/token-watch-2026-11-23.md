# Token optimisation watch — 2026-11-23

## Method and scope
This run asks whether anything newly available would let the office do the same work for fewer tokens. Inputs were restricted to two local files: `docs/token-watch-2026-11-24.md` (the most recent completed watch provided) and `AGENTS.md` (the in-force rules). The run had file tools only — no shell, no network, no changelog, pricing page, release notes or issue tracker. No external claim could therefore be independently verified, and none is recorded here. Findings, had any appeared, would be proposals only; none was applied.

## Result
Nothing worth adopting appeared. Under the sources supplied there is no verifiable new OpenCode feature that cuts context (caching, compaction, tool-result truncation, subagent scoping); no new routing, batching or prompt-caching technique; no compression or summarisation tooling shown to beat `rtk` or `caveman` on this workload; and no provider price, quota or rate-limit change that would alter the free-first policy. No new finding is proposed, so there is no claim, source, token effect or risk to weigh.

## Baseline confirmed (unchanged)
`AGENTS.md` still requires graph-first recall via `graphify query` against `graphify-out/graph.json`, refreshed incrementally when stale; `rtk` wrappers (`read`, `grep`, `ls`, `find`, `git`, `diff`, `json`, `tree`, `wc`) in place of raw commands; filtering at source with `jq`, `python3 -c`, `grep -m` and `head`; bulky payloads through `caveman_compress` / `caveman_toon_encode`, recovered with `caveman_retrieve`; size checks before reading; no re-reading; outcomes reported rather than payloads; and playwright-based browser verification for client-visible changes. Budget is denominated in paid tokens (D11): free-model work does not consume the per-role daily cap. These remain the cheapest known path; this watch changes none of them.

## Prior findings — historical, not re-adopted
The 2026-10-26 watch logged three items (OpenCode 2 background compaction reusing prompt cache, per-agent compaction settings for explore agents, clearer reporting of truncated turns). The 2026-11-24 watch treated them as prior record with stated risks, not new findings. They remain unre-verified here and carry no action.

## Pricing / routing
No price, quota or rate-limit change appears in the provided files. The D11 free-first policy and the paid-token budget stand as written; no change is proposed.

No file other than this report was touched: `opencode.jsonc`, agent skill allow-lists, autonomy budget, router policy and all skills are unchanged. No follow-up tasks were created.
