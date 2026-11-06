# Token optimisation watch — 2026-11-06

Result (one line): no adoptable token-saving change appeared; one correction did — rtk's savings figure is vendor-reported and disputed upstream, so today's 2.80M is an upper bound, not a verified saving.

## Finding 1 — rtk savings accounting is disputed upstream (measurement correction, not a change)

- Claim: the office's rtk savings number is rtk's own counter, and upstream states that counter overstates `read`/`grep` rows by orders of magnitude because it books the full raw file as the baseline the agent never asked for; the office's two largest rows (rtk read 3,402 calls / 90.0% saved; rtk grep 5,823 calls / 88.2% saved) are exactly the classes upstream flags. The office's 19,593 commands / 2.80M tokens saved / 44.4% of spend must therefore be read as a vendor-reported upper bound, not an independently measured saving. This qualifies the 2026-11-05 conclusion rather than restating it.
- Source: https://github.com/rtk-ai/rtk/issues/2805 (open, `priority:high`, `help wanted`, seen 2026-11-06) — repro: 2.1M tokens claimed "100% saved" vs ~195 real; the accounting commit lands in the 1.2.0 line, not in the office's rtk 1.0.1; comment 2026-11-02 shows a second mechanism (the agent's own trailing pipe) still inflating on 11,902 commands, where two runs of one piped command were 15% of the 16.94M dashboard total. https://github.com/rtk-ai/rtk/issues/2762 (closed as duplicate of #2805 on 2026-09-13; reproducible on RTK 1.0.1 per comment 2026-10-23). Office side: office savings API, 2026-11-06 — rtk 19,593 commands, 2.80M tokens saved, 44.4% of spend.
- Expected token effect: 0 tokens saved. The effect is on trust in the metric: do not describe rtk savings as measured, and do not use 44.4% to justify retaining or replacing any lever.
- Risk: low. rtk's real output filtering still cuts context and stays in place; only the attribution language changes. Caveat carried forward: upstream's own honest residue is small (repeating runs ≈ 41 tokens/command in one 1,021-command audit), so a measured rtk-on/rtk-off A/B may show much less benefit than the headline — or may show real benefit on `grep` (89.7% measured on large results). Unmeasured either way.

## Finding 2 — no new OpenCode release since 2026-10-30

- Claim: no OpenCode feature appeared that would cut context today; the current release is still v2.2.5 (2026-10-30), so nothing new in caching, tool-result truncation or subagent scoping to adopt.
- Source: https://opencode.ai/changelog (seen 2026-11-06, newest entry v2.2.5, October 30, 2026) and https://www.opencode.asia/changelog/ (seen 2026-11-06: "reviewed as of November 6, 2026, when the current version was v2.2.5").
- Expected token effect: 0 tokens. The one context feature not yet reported in any watch is v2.2.5's `"compaction": { "buffer": "20%" }` (percentage of the model's context window); it is a config change, unmeasured for this office, and the office's spend posture gives no pressure to make it.
- Risk: touching opencode.jsonc is out of scope for this watch; any compaction change needs the owner's go-ahead plus an A/B measurement.

## Finding 3 — rtk upstream line is pre-release only; no upgrade justified

- Claim: rtk ships only 1.2.0 release candidates now (latest dev-1.2.0-rc.618, 2026-11-05), including rc.615 "swap commands rtk has no filter for" (2026-11-05) and rc.612 "fix(gain): distinguish filtered timings from passthrough lifetimes" (2026-11-03); the token-cap accounting commit (2026-10-29) is in that line and not in the office's rtk 1.0.1.
- Source: https://github.com/rtk-ai/rtk/releases and https://github.com/rtk-ai/rtk/tags (seen 2026-11-06; newest tags all `dev-1.2.0-rc.*`); office version from the local token-optimisation record: rtk 1.0.1 at /usr/local/bin/rtk.
- Expected token effect: 0 tokens today. A newer build would improve the accuracy of the savings ledger, not the amount of context consumed.
- Risk: pre-release upgrade with no measurement behind it is unjustified; do not upgrade on the strength of this watch.

## Finding 4 — caveman is current and stays complementary

- Claim: the office is already on the current caveman CLI, and upstream's own numbers argue against expecting much from it: caveman's release notes report the default voice at 3% median output reduction (ultracave 35%) and state that published savings remain labelled with their original rules and methods; the 2026-10-23 binary release only widens the code compressor to more languages.
- Source: https://github.com/JuliusBrussee/caveman/releases (seen 2026-11-06 — v4.0.1 latest CLI, 2026-10-13; bin-v4.0.2 binaries, 2026-10-23; v3.1.0 notes with the eval figures); office savings API, 2026-11-06 — caveman 0 compression records, 0 tokens saved; MCP git server 26 calls, 14,092 bytes attributed.
- Expected token effect: 0 tokens. No upgrade, and no savings to attribute to caveman.
- Risk: attributing savings to caveman without a live compression record would misstate the ledger.

## Finding 5 — provider pricing, quota and free tier unchanged

- Claim: no provider change alters the free-first, direct-MiniMax routing policy. MiniMax M3.1 Flash remains USD 0.15 input / 0.60 output / 0.015 cached per 1M tokens with a 1M context window, and Ollama Cloud's free tier remains a $0 tier with qualitative usage limits.
- Source: https://www.minimax.io/blog/minimax-m31f (seen 2026-11-06) and https://ollama.com/pricing (seen 2026-11-06).
- Expected token effect: 0 tokens. Routing, quota and budget policy stay as they are.
- Risk: MiniMax must stay on its direct path — the documented caveman-proxy auth break still applies. Revisit if provider pricing or free-tier terms move.

## Rules followed

- Proposal-finding task only. Nothing was changed: no opencode.jsonc edit, no skill or allow-list change, no autonomy-budget change, no router or model-policy change, no source file touched, no service started or restarted, no shell command run, and nothing committed to git.
- No follow-up tasks were created.
- Office spend posture: 2,294,941 of 12,000,000 tokens used (19.1%), per-role budget 4,000,000; rtk remains in place as the primary lever with its savings now treated as vendor-reported, and caveman remains complementary with zero measured use.
