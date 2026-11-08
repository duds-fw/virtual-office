# Token optimisation watch — 2026-11-08

Result (one line): one new lever appeared — OpenCode v2.2.6 adds cache-TTL session warming — but adopting it needs a config edit this task may not make, so nothing is adopted today.

## Finding 1 — OpenCode v2.2.6: session warming on a cache-TTL clock

- Claim: v2.2.6 (released 2026-11-06 23:37, after the 2026-11-06 watch) adds provider- and model-specific session warming with an `interval: "auto"` mode derived from the prompt-cache TTL — the first new prompt-cache lever since v2.2.0.
- Source: OpenCode changelog and releases, seen 2026-11-08, https://opencode.ai/changelog/v2.2.6 — "Added provider- and model-specific session warming settings, including an `interval: \"auto\"` mode based on cache TTL" (#60025, #60969). The same release adds MCP connection pooling and a 2s MCP-connect wait (latency wins, not token wins).
- Expected token effect: material but unmeasured — a warm cache moves repeated prefixes to MiniMax's cached-read $0.015/M against $0.15/M fresh input, ~90% less on the cached part. Money only on the pay-as-you-go route now that free models are exhausted; under an M Plan key it cuts quota burn, not cost.
- Risk: medium-high as a proposal. It needs an `opencode.jsonc` edit (out of scope here), and warming's keep-alive requests cost tokens themselves — measure against a cold-cache baseline first.

## Finding 2 — rtk and caveman: pre-releases only, no new compression lever

- Claim: rtk published dev-1.2.0-rc.619 and rc.620 since the last watch; both are pre-releases and neither adds a token-saving capability, so the measured rtk baseline is unchanged. caveman's 08 Nov middleware releases are a dependency and security pin, not a compression gain.
- Source: rtk releases, seen 2026-11-08, https://github.com/rtk-ai/rtk/releases — rc.620 (07 Nov, docs only), rc.619 (06 Nov, "fix(hooks): honour exclude_commands for a swapped program called by path"); no stable tag in the window. caveman releases, seen 2026-11-08, https://github.com/JuliusBrussee/caveman/releases — `@caveman-ai/middleware` 1.1.0 and Python 1.0.1 on 08 Nov, bin-v4.1.0 on 07 Nov; the MCP adapter now requires `@modelcontextprotocol/sdk` ≥ 1.32.0 (advisory GHSA-6prh-2h8m-c8cw), and on SDK 1.30.x/1.31.x MCP results pass through uncompressed.
- Expected token effect: 0 tokens today from either. rc.619 removes a little unfiltered raw output when a swapped program is invoked by path — a marginal variant of the rc.615 fix already recorded on 2026-11-06. caveman's proxy route does not carry MiniMax and the office has no measured caveman compression use; on an old SDK the MCP layer stops compressing altogether, the reverse of a saving.
- Risk: none from not adopting rtk — a pre-release is not a stable upgrade path and must not be adopted on a token-savings claim alone. caveman's SDK pin is medium operationally, zero as a token item, and upgrading the middleware is outside this task's authority; no caveman saving may be claimed until a live compression record exists.

## Finding 3 — MiniMax pricing and quota: rate card and windows unchanged

- Claim: the LLM rate card and M Plan quota rules are unchanged in the window, so the direct-MiniMax, free-first routing policy stands; no cheaper first-party route appeared.
- Source: MiniMax pricing overview and M Plan FAQ, seen 2026-11-08, https://platform.minimax.io/docs/pricing/overview and https://platform.minimax.io/docs/m-plan/faq — M3.1-Flash $0.15 in / $0.60 out / $0.015 per M cached-read; M Plan tiers Go/Explore/Build at 1×/3×/7.5× quota, 5-hour and weekly windows via `mmx quota`.
- Expected token effect: 0 tokens from the first-party card. Third-party reseller quotes for the same model (seen 2026-11-08 at https://models.litellm.ai/models/minimax-m3p1-flash) are not an office lever: MiniMax traffic must stay direct, and a third-party route is the class of change the caveman-proxy auth break showed to be unsafe.
- Risk: the cached-read rate only bills on a pay-as-you-go key, not an M Plan key — verify before quoting any cache saving. Revisit 2026-11-09.

## Rules followed

- Proposal-finding task only: no configuration, skill, allow-list, autonomy budget, router policy or provider change was made, and no follow-up task was created. Only this document was written.
- MiniMax stays direct (the caveman proxy's upstreams are fixed to openai/anthropic/opencode-go and broke MiniMax auth); rtk and caveman-native tool output remain the levers.
- Note: the 2026-11-07 watch was booked but lost with the stale board served by the office's own service defect, and no watch doc exists for that date. It was not re-booked for a past date; the 2026-11-08 window below covers rtk rc.619/rc.620 and the caveman 07–08 Nov releases that it would have seen.

Verdict: one proposal worth triaging — OpenCode v2.2.6 cache-TTL session warming — no adoption today; hold rtk, hold the direct MiniMax route, revisit 2026-11-09.
