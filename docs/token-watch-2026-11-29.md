# Token optimisation watch — 2026-11-29

## Method and scope
This run asks whether anything newly available since 2026-11-23 would let the office do the same work for fewer tokens. Inputs: `docs/token-watch-2026-11-23.md`, `docs/token-watch-2026-11-01.md`, and `/home/opencode/virtual-office/AGENTS.md` (in-force rules). Web search was attempted (3 queries: OpenCode features, rtk/caveman updates, provider pricing/quota) but returned HTTP 402 — no network access, so no external claim could be independently verified and none is recorded. Findings would be proposals only; none was applied.

## Result
Nothing worth adopting appeared. With no verifiable external source, there is no new OpenCode feature that cuts context (caching, compaction, tool-result truncation, subagent scoping); no new routing, batching or prompt-caching technique; no compression/summarisation tooling shown to beat `rtk` or `caveman` on this workload; and no provider price, quota or rate-limit change that would alter the free-first policy. No new finding is proposed, so there is no claim, source, token effect or risk to weigh.

## Baseline confirmed (unchanged)
`AGENTS.md` still requires graph-first recall via `graphify query` against `graphify-out/graph.json`, refreshed incrementally when stale; `rtk` wrappers (`read`, `grep`, `ls`, `find`, `git`, `diff`, `json`, `tree`, `wc`) in place of raw commands; filtering at source with `jq`, `python3 -c`, `grep -m` and `head`; bulky payloads through `caveman_compress` / `caveman_toon_encode`, recovered with `caveman_retrieve`; size checks before reading; no re-reading; outcomes reported rather than payloads; and playwright-based browser verification for client-visible changes. Budget is denominated in paid tokens (D11): free-model work does not consume the per-role daily cap. These remain the cheapest known path; this watch changes none of them.

## Prior findings — historical, not re-adopted
The 2026-10-26 watch logged three items (OpenCode background compaction reusing prompt cache, per-agent compaction settings for explore agents, clearer reporting of truncated turns). The 2026-11-23 watch treated them as prior record with stated risks, not new findings. They remain unverified here and carry no action.

## Pricing / routing
No price, quota or rate-limit change could be verified (network unavailable). The D11 free-first policy and the paid-token budget stand as written; no change is proposed.

No file other than this report was touched: `opencode.jsonc`, agent skill allow-lists, autonomy budget, router policy and all skills are unchanged. No follow-up tasks were created.