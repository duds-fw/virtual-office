# Token optimisation watch — 2026-11-06

Result (one line): nothing worth adopting — no release, price or quota change appeared in the last 24h that would let the office do the same work for fewer tokens.

## Finding 1 — rtk: no stable release, no new compression capability

- Claim: rtk is unchanged since the 2026-11-05 watch; the only publishes are automated dev pre-releases with CI and filtering fixes, not new token-saving features.
- Source: rtk release feed, seen 2026-11-06, https://github.com/rtk-ai/rtk/releases — newest tags are dev-1.2.0-rc.618 (05 Nov 19:00, pinned rust-toolchain SHA), rc.617 (05 Nov 15:32, static musl Linux binaries), rc.616 (05 Nov 14:12, mimalloc on musl), rc.615 (05 Nov 00:51, "fix(pipeline): swap commands rtk has no filter for"). No stable release in the window.
- Expected token effect: 0 tokens today. rc.615 may remove a small amount of unfiltered raw output from the pipeline, but the office's measured savings come from the stable build, which did not move.
- Risk: none from the pre-releases; a pre-release is not a stable upgrade path and must not be adopted on a token-savings claim alone.

## Finding 2 — OpenCode: no release in the window

- Claim: no new OpenCode feature that cuts context was published between 2026-11-05 and 2026-11-06.
- Source: OpenCode changelog and GitHub releases, seen 2026-11-06, https://opencode.ai/changelog and https://github.com/anomalyco/opencode/releases — latest product release is v2.2.5 (30 Oct 2026); the only newer tag is process-daemon v0.5.0 (05 Nov), an opencode-pty build with no context or token effect.
- Expected token effect: 0 tokens. The context-cutting levers (percentage `compaction.buffer`, v2.2.5, 30 Oct; configurable per-model prompt-cache TTLs, v2.2.0, 27 Oct) all pre-date yesterday's watch, and enabling them means editing opencode.jsonc, which this task may not do.
- Risk: low. A stale `compaction.buffer`/cache-TTL setting is an untested change to context handling; it stays a proposal only.

## Finding 3 — provider pricing and quota: no change to the free-first policy

- Claim: MiniMax's published LLM price card and M Plan quota rules are unchanged in the window, so the direct MiniMax, free-first routing policy stands.
- Source: MiniMax pricing overview, seen 2026-11-06, https://platform.minimax.io/docs/pricing/overview — MiniMax-M3.1-Flash $0.15 in / $0.60 out / $0.015 per M cached-read tokens (M3 unchanged at $0.30/$1.20 to 512k, doubling above); M Plan FAQ, seen 2026-11-06, https://platform.minimax.io/docs/m-plan/faq — 5-hour and weekly windows, quota checked via `mmx quota`, no new quota regime dated in the window.
- Expected token effect: 0 tokens. The cached-read rate at 10% of input would reward explicit cache breakpoints on pay-as-you-go, but the office runs the M Plan subscription (minimax-coding-plan), so the rate card does not change what a request costs, and the office must stay direct on MiniMax per the documented caveman-proxy auth break.
- Risk: provider output or quota may change after this watch; revisit in the 2026-11-07 watch.

## Rules followed

- Proposal-finding task only; no configuration, skill, budget, or router policy was changed, and no follow-up task was created.
- The office savings API returned 401 to this watch, so today's rtk/caveman counters could not be re-read; findings 1 and 3 rest on release and pricing feeds, not on office counters.
- rtk stays the primary lever on the 2026-11-05 measurement; caveman still shows zero measured use.

Verdict: nothing worth adopting on 2026-11-06 — hold rtk, hold the direct MiniMax free-first route, and revisit on 2026-11-07.
