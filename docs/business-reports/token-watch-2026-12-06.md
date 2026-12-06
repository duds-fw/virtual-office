# Token optimisation watch — 2026-12-06

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools + web. No config, skill, autonomy budget, router policy, allow-list or agent touched; no follow-up task.

## Claim

**1. Carried — background compaction unpinned. STILL OPEN (since 2026-11-19).**
- *Claim*: compaction block never pins `background`; upstream says a background summary that ends up unused still costs tokens. Proposal: one line `"background": false`.
- *Source*: `/home/opencode/.config/opencode/opencode.jsonc` compaction block (auto true, keep.tokens 30000, buffer 20000, no `background`); upstream v2.3.1 #64290; carried at token-watch-2026-12-01/02/04/05.
- *Effect*: one summary written but never consumed per compaction event — a few thousand tokens each; concentrates on small-window free routes, not the 1M default. Not bookable offline (meter has no token counter).
- *Risk*: low; latency-for-tokens trade. Ignored (not fatal) on a pre-v2.3.1 binary. Proposal only, unapplied.

**2. Carried — version gap. STILL OPEN, head still v2.4.5 (2026-12-04), no new release since 2026-12-05.**
- *Claim*: local ceiling v2.3.0 (2026-11-13) vs upstream v2.4.5 — seven releases behind. v2.4.1 makes `keep.tokens` real (#65768) and drops post-compaction cache cost (#65788); v2.4.2 removed ~700 tokens/request of Code Mode definitions (#66465); v2.4.3 capped `grep` at 50 KB (#66927); v2.4.4 keeps both ends of truncated shell output (#67159/#67421/#67666) and fixes Anthropic-fallback/compaction token counts (#67833).
- *Source*: `/home/opencode/opencode/CHANGELOG.md:5` (v2.3.0); https://opencode.ai/changelog (fetched 2026-12-06). No newer entry than 2026-12-04.
- *Effect*: ~700 tokens/request from v2.4.2 alone; v2.4.1 makes the configured 30k keep real; v2.4.4 makes fallback/compaction turns countable (precondition for measuring claim 1). Not bookable from local files.
- *Risk*: medium; wider blast radius than a config line (plugin loading, storage write path, image tool rename). One attended step, `opencode --version` before/after. Proposal only.

**3. Carried — free-route candidate: "Beam Contributor" (limited regions/time, ∞ allowance). STILL OPEN.**
- *Claim*: OpenCode Go lists a free model "Beam Contributor" with unlimited allowance (limited regions, limited time). 2026-12-06 console fetch also shows versioned free contributors Muse Spark 1.3 and SubQ Savant 1.4 (both ∞, limited regions/time), alongside Muse Spark 1.2, Iceman and SubQ Savant — same lever, same pool.
- *Source*: https://opencode.ai/console/go (fetched 2026-12-06).
- *Effect*: potential free-first routing addition for non-critical ticks; unbounded allowance would cut paid-route spend to zero on that path. No number until metered.
- *Risk*: high — limited regions may exclude this host; limited time means it can vanish; no SLA. Proposal only; no route change made.

## Checked, no proposal

- Pricing deltas: unchanged — Gemini 4 Argon $4/$20 per 1M (post 2026-11-30), DeepSeek V4.1 Flash 60% off (no end date). No change to the office's explicit routes.
- New free-contributor point releases (Muse Spark 1.3, SubQ Savant 1.4, Hy4 flash) are the same free-route lever as item 3, not a new proposal; Hy4 flash is paid ($100/$200 monthly), not free.
- v2.4.5 unchanged: no new release since 2026-12-05 (Code Mode catalog + `search` #68086, ripgrep 16.0.0 #66856, last-session default model #68099, models.dev recommended API #67250) — no effect on the office's explicit routes.
- Compression tooling: caveman still at `bin-v4.0.1` (modules.lock all `asked == installed`); rtk + caveman stand. No newer local upgrade.
- Prompt caching: no GPT-6.2 route in office router; v2.3.2-style cached system prompt still not applicable. No new caching lever.
- Compaction block: still no `background` key (`opencode.jsonc:404-410`); keep.tokens 30000, buffer 20000.

## Watch

Live binary version unverifiable offline (compiled `/root/.opencode/bin/opencode`). One command decides claims 1 and 2: `opencode --version`. Meter `/home/stocks/state/usage.json` carries no token counter; instrument is ledger `GET /api/agency/savings`, read once after upgrade. No saving bookable from local files this tick. No config, skill, budget, router or allow-list touched; no follow-up task created. No adoptable finding beyond the two carried proposals plus the free-route candidate pool above.

No file other than this report was touched: `opencode.jsonc`, agent skill allow-lists, autonomy budget, router policy and all skills are unchanged. No follow-up tasks were created.
