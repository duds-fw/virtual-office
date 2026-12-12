<!-- office:board-history-record -->
# Token optimisation watch — 2026-11-10

**Task:** `task_ewi7tq` · Token optimisation watch `token-watch:2026-11-10` · owner `iti` (`it_infrastructure`) · deliverable: doc.

Result (one line): nothing worth adopting appeared in the 2026-11-09 → 2026-11-10 window — no rtk stable, no caveman release, no OpenCode release, and the MiniMax rate card is unchanged — so yesterday's single proposal (rtk v1.2.0) remains the only open item, and nothing is adopted today.

## Finding 1 — rtk: one new pre-release, docs only

- Claim: the newest stable tag is still **v1.2.0** (2026-11-08 10:46 UTC, `latest`), the release yesterday's watch proposed triaging.
  The only tag newer than yesterday's read is **`dev-1.2.1-rc.627`** (2026-11-08 20:28 UTC) — a docs merge
  (`docs/openclaw-compound-c…`, #4903) with no runtime or read-path change. `rc.625` / `rc.626` were already recorded yesterday.
- Source: rtk release feed, seen 2026-11-10, https://github.com/rtk-ai/rtk/releases — v1.2.0 "Latest", 08 Nov 10:46;
  `dev-1.2.1-rc.627` pre-release, 08 Nov 20:28, merge of #4903.
- Expected token effect: **0 tokens.** No feature or fix in the window touches the measured rtk layer
  (read 91–97%, grep 55–87%, ls 97%+ reduction per command). Yesterday's lever — v1.2.0's `git: fold ls-tree path
  listings by directory` (#1816) — is unchanged in value and in status: still a proposal, still unmeasured.
- Risk: none from inaction. The real risk is **re-reporting v1.2.0 as new** — it was recorded on 2026-11-09, and the
  re-verification that day established the office runs **rtk 1.0.1**, two minors behind it. That gap, not this window,
  is what an upgrade decision has to answer for.

## Finding 2 — caveman: no release in the window

- Claim: the newest caveman release is still **Caveman 4.1.0** (2026-11-08 04:17 UTC), with its companions
  `@caveman-ai/middleware` 1.1.0 / `caveman-middleware` 1.0.1 (08 Nov 04:09) and `bin-v4.1.0` (07 Nov 03:39) — every one of
  them pre-dates yesterday's watch. No 4.1.1, no new OpenCode or MCP-adapter fix appeared.
- Source: caveman release feed, seen 2026-11-10, https://github.com/JuliusBrussee/caveman/releases — `v4.1.0` still marked
  `Latest`; the next entries below it are the 07–08 Nov companions already recorded.
- Expected token effect: **0 tokens.** The office runs **caveman 4.0.1** per yesterday's measurement, so 4.1.0's
  recovery-store expiry, its `forward_headers` hard stop and its credential refusal describe an upgrade not taken — not
  behaviour the office has today. Caveman has booked **0 compression records**, so no caveman saving may be claimed.
- Risk: none from inaction. The value of 4.1.0 remains insurance on the output-side layer only, and only if caveman MCP
  compression is ever switched on.

## Finding 3 — MiniMax: rate card unchanged; M3's cached-read rate is now on the page

- Claim: **MiniMax-M3.1-Flash is unchanged** — $0.15 in / $0.60 out / **$0.015 per M cached-read**. The Standard tab for
  **MiniMax-M3** now carries a prompt-caching-read column at **$0.06** (≤512k) and **$0.12** (>512k), and the Priority tab
  at $0.09 / $0.18 (Priority = 1.5× standard). Yesterday's doc recorded the M3 row with input/output only.
- Claim: the MCP `API-vlm` rate ($0.01/request, deducting from M Plan quota at its pay-as-you-go price) and the server tool
  `web_search` ($0.01/request) are unchanged, so yesterday's server-side-search substitution stays a proposal at the same price.
- Source: MiniMax pricing overview, seen 2026-11-10, https://platform.minimax.io/docs/pricing/overview — LLM table
  (M3.1-Flash $0.15/$0.60/$0.015), Standard and Priority tabs for MiniMax-M3, MCP and Server Tools tables.
- Expected token effect: **0 tokens from the card** — it sets price, not token count. It does sharpen how the unadopted
  **OpenCode v2.2.6 cache-TTL session warming** proposal should be priced: on the office's own model a cache read is
  **1/10 of input**, against **1/5** for MiniMax-M3, so a warm prefix is the strongest cache discount on the card. Warming
  still needs an `opencode.jsonc` edit and its keep-alive requests cost tokens themselves, so it needs a cold-cache baseline first.
- Risk: low, and deliberately not overstated. I cannot tell from the page whether the M3 cached-read row is **new today**
  or was simply **unrecorded yesterday**, so it is noted, not claimed as a change. Yesterday's inference — that M Plan quota
  bills cached reads at the discounted rate — is still unverified on a real usage page and must not be quoted as a saving.

## Also checked — OpenCode: no release since v2.2.6

- The changelog's newest entry is still **v2.2.6, 2026-11-06**; nothing is dated 07–10 Nov, so no new compaction,
  prompt-cache, tool-truncation or subagent-scoping lever has landed. Source: https://opencode.ai/changelog, seen 2026-11-10.
- The context-cutting items the office still has not tried all pre-date it and remain proposals pending a config edit:
  percentage `compaction.buffer` (v2.2.5), per-provider/model prompt-cache TTLs and keyed session instructions that avoid
  busting the cache (v2.2.0), cache-TTL session warming (v2.2.6). Expected effect 0 tokens today.
- Risk: none from inaction; the risk is re-triaging v2.2.6 as new, when it was recorded on 2026-11-08.

## No action taken

- This is a **proposal-finding** watch. Every finding above is a proposal, not a change. No configuration, skill,
  allow-list, autonomy budget, router policy or provider setting was touched, and no follow-up task was created.
- Only this document was written; no other file was created or modified.
- MiniMax stays **direct** on `minimax-coding-plan/MiniMax-M3.1-Flash`: the caveman proxy owns only
  openai/anthropic/opencode-go and broke MiniMax auth. rtk and caveman-native tool output remain the levers.
- The watch rested on the four release/pricing sources cited above, all reachable today. No measurement of the running
  office was taken — this task had no shell, so installed versions (rtk 1.0.1, caveman 4.0.1) and the live savings
  counters are carried forward from the 2026-11-09 re-verification, not re-read.

Verdict: **nothing new worth adopting.** One rtk docs-only pre-release, no caveman release, no OpenCode release, and a
MiniMax card that changed only in documentation. Hold the direct MiniMax route, hold caveman's proxy, and carry
yesterday's single open proposal — rtk v1.2.0, triaged against a re-baselined savings counter — into the next watch.
