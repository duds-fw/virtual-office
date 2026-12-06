# Token optimisation watch — 2026-12-05

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools + web. No config, skill, autonomy budget, router policy, allow-list or agent touched; no follow-up task.

## Claim

**1. Carried — background compaction unpinned. STILL OPEN (since 2026-11-19).**
- *Claim*: compaction block never pins `background`; upstream says a background summary that ends up unused still costs tokens. Proposal: one line `"background": false`.
- *Source*: `/root/.config/opencode/opencode.jsonc` compaction block (auto true, keep.tokens 50000, buffer 20000, no `background`); upstream v2.3.1 #64290 (https://opencode.ai/changelog); carried at token-watch-2026-12-01/12-02.
- *Effect*: one summary written but never consumed per compaction event — a few thousand tokens each; concentrates on small-window free routes, not the 1M default. Not bookable offline (meter has no token counter).
- *Risk*: low; latency-for-tokens trade. Ignored (not fatal) on a pre-v2.3.1 binary. Proposal only, unapplied.

**2. Carried — version gap. STILL OPEN, head now v2.4.5 (2026-12-04).**
- *Claim*: local ceiling v2.3.0 (2026-11-13) vs upstream v2.4.5 — wider than the v2.4.3 head on 12-01; v2.4.4 adds Anthropic fallback/compaction token-count accuracy (#67833); v2.4.5 adds MCP resilience (#67926/#67899), Code Mode catalog + `search` (#68086), ripgrep 16.0.0 (#66856), last-session default model (#68099).
- *Source*: `/home/opencode/opencode/CHANGELOG.md:5` (v2.3.0); https://opencode.ai/changelog (fetched 2026-12-06).
- *Effect*: v2.4.1 makes `keep.tokens: 50000` real (#65768) and cuts post-compaction cache cost (#65788); v2.4.2 removes ~700 tokens/request of Code Mode defs (#66465); v2.4.3 caps `grep` at 50 KB (#66927); v2.4.4 makes fallback/compaction turns countable (#67833) — precondition for measuring claim 1.
- *Risk*: medium; wider blast radius than a config line (plugin loading, storage write path, image tool rename). One attended step, `opencode --version` before/after. Proposal only.

**3. NEW — free-route candidate: "Beam Contributor" (limited regions/time, ∞ allowance).**
- *Claim*: OpenCode Go lists a new free model "Beam Contributor" with unlimited allowance (limited regions, limited time) alongside other free contributors (Muse Spark, Iceman, SubQ Savant).
- *Source*: https://opencode.ai/console/go (fetched 2026-12-06); https://models.litellm.ai/providers/opencode_go (prices updated 2026-12-04).
- *Effect*: potential free-first routing addition for non-critical ticks; unbounded allowance would cut paid-route spend to zero on that path. No number until metered.
- *Risk*: high — limited regions may exclude this host; limited time means it can vanish; no SLA. Proposal only; no route change made.

## Checked, no proposal

- Pricing deltas: Gemini 4 Argon half-price ended 2026-11-30 (back to $4/$20 per 1M) raises cost on that route; DeepSeek V4.1 Flash 60% off (no end date) lowers it. No change to office's explicit routes.
- v2.4.5 Code Mode catalog + `search` (#68086), ripgrep 16.0.0 (#66856), last-session default model (#68099), models.dev recommended API (#67250) — context shape / tool version / routing defaults; no effect on the office's explicit routes.
- Compression tooling: caveman still at `bin-v4.0.1` (modules.lock all `asked == installed`); rtk + caveman stand. No newer local upgrade.
- Prompt caching: no GPT-6.2 route in office router; v2.3.2-style cached system prompt still not applicable. No new caching lever.

## Watch

Live binary version unverifiable offline (compiled `/root/.opencode/bin/opencode`). One command decides claims 1 and 2: `opencode --version`. Meter `/home/stocks/state/usage.json` (2026-12-06; stepsToday 8, queuedStepsToday 0, two hourly_tick_cap refusals) carries no token counter; instrument is ledger `GET /api/agency/savings`, read once after upgrade. No saving bookable from local files this tick. No config, skill, budget, router or allow-list touched; no follow-up task created. No adoptable finding beyond the two carried proposals plus the free-route candidate above.