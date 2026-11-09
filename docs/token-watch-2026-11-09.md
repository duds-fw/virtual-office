# Token optimisation watch — 2026-11-09

**Task:** `task_se9cwb` · Token optimisation watch `token-watch:2026-11-09` · owner `iti` (`it_infrastructure`) · deliverable: doc.

Result (one line): one new lever appeared — rtk published a **stable v1.2.0** whose git `ls-tree` directory folding cuts tree-listing tokens — and the MiniMax M Plan FAQ settles yesterday's open cached-read question; nothing is adopted today, everything is a proposal.

## Finding 1 — rtk v1.2.0 stable: tree listings fold by directory

- Claim: rtk published its first stable tag since v1.1.0 — **v1.2.0**, 2026-11-08 10:46 UTC, with `latest` repointed at it.
  Yesterday's watch saw only `dev-1.2.0-rc.619` / `rc.620` and recorded "no stable tag in the window"; a stable upgrade path now exists.
- Claim: its one new feature is token-relevant — **`git: fold ls-tree path listings by directory`** (#1816).
  Two read-path changes land with it: `read: separate line numbers with a tab` (#4647) and
  `read: window the tracking baseline like the output, so a partial read is not booked as a saving` (#3943).
  `ls` also reverts to plain `ls` output instead of rtk's long listing (#4833).
- Claim: `dev-1.2.1-rc.625` / `rc.626` (08 Nov) are pre-releases — a dependency bump and a Copilot-hook fix, no token effect.
- Source: rtk release feed, seen 2026-11-09, https://github.com/rtk-ai/rtk/releases — v1.2.0, "1.2.0 (2026-11-08)", feature #1816, fixes #4647 / #3943 / #4833.
- Expected token effect: small but one-directional. The office's `rtk git` / `rtk tree` / `rtk ls` calls are the measured rtk layer
  (read 91–97%, grep 55–87%, ls 97%+ per-command reduction). Folding `ls-tree` paths by directory removes a path segment per entry
  from every tree listing, and `ls` trims the long listing. #3943 is a **measurement** fix, not a saving: after the upgrade rtk books
  fewer tokens against partial reads, so the reported baseline may fall while real use does not. Unmeasured until a before/after run.
- Risk: medium as a proposal, low as a decision to defer. v1.2.0 carries hook-rewrite changes
  (`rewrite commands without rewriting the text between them`, `swap commands rtk has no filter for`), so an upgrade changes the
  instrument the office's savings accounting depends on. **Version check, now done (re-verification pass): the installed rtk is
  `1.0.1`** — v1.2.0 is therefore two minor jumps from what the office runs, not one, and the office's savings baseline was measured
  on 1.0.1 rather than the 1.1.0 the watch assumed. An upgrade is outside this task's authority either way.

## Finding 2 — caveman 4.1.0: the recovery store no longer silently stops compression

- Claim: caveman 4.1.0's notes carry three items that bear on token flow and were in no prior watch.
  (a) **The recovery store no longer fills up and stops compressing** — old handles expire (sessions idle 14/30 days, oldest first,
  down to 80% of cap), an expired handle answers `cave_expired_recovery`, a damaged store refuses writes and is repairable via
  `caveman-proxy recovery-store status|check|repair`.
  (b) **`forward_headers` under a `providers.<name>` block now stops the proxy from starting** instead of being silently ignored
  behind an upstream 401 — the exact symptom the office hit when MiniMax was wrongly pushed through the proxy.
  (c) **`caveman-compress` refuses a file whose text holds a credential**, naming the line and never the secret.
- Claim: caveman's Pi client sends per-prompt context as a *message* so the provider's prompt cache survives each prompt
  (#1364, #1376) — the same cache-preserving pattern OpenCode already gives the office through keyed session instructions
  (#56550, v2.2.0). Technique worth copying, not a lever: the office runs OpenCode, not Pi.
- Source: caveman releases, seen 2026-11-09, https://github.com/JuliusBrussee/caveman/releases — "Caveman 4.1.0", published
  2026-11-08 04:17 UTC; Pi 0.3.2 fixes #1364 / #1376. The `@modelcontextprotocol/sdk` ≥ 1.32.0 pin from 2026-11-08 is unchanged.
- Expected token effect: 0 tokens today. The office runs on minimax-coding-plan/MiniMax-M3.1-Flash directly, the caveman proxy owns
  only openai/anthropic/opencode-go, and the office's caveman counters still show no measured compression. The value is **insurance on
  the output-side layer**: if caveman MCP compression is ever switched on, 4.1.0 removes the silent failure mode in which compression
  stops and raw payload flows straight into context — the worst case for tokens.
- Risk: low as a proposal. Two operational gotchas for any future proxy use: `forward_headers` under `providers.<name>` now **stops the
  proxy from starting**, so an existing block written that way fails loudly on upgrade instead of passing through silently; and
  caveman-compress refusing credential-bearing files means secrets must move to env vars first. Neither is a token item for today's
  routing, and no caveman saving may be claimed until a live compression record exists.

## Finding 3 — MiniMax: rate card unchanged, M Plan bills cached reads at the pay-as-you-go price

- Claim: yesterday's "revisit 2026-11-09" note resolves. The rate card is **unchanged**: MiniMax-M3.1-Flash $0.15 in / $0.60 out /
  **$0.015 per M cached-read**; MiniMax-M3 standard $0.30/$1.20 (≤512k, permanent 50% off) and $0.60/$2.40 (>512k); Priority 1.5×.
  M Plan tiers unchanged at Go/Explore/Build = 1×/3×/7.5× quota, independent 5-hour and weekly windows, no carry-over.
- Claim: the open question from yesterday — *does the cached-read rate apply on an M Plan key, or only pay-as-you-go?* — is answered by
  the M Plan FAQ: **"M Plan API endpoints with pay-as-you-go pricing deduct from your included M Plan quota at the corresponding endpoint
  price"**, and **"API-vlm called through M Plan deducts from the included M Plan quota according to its pay-as-you-go price."**
  A cached read therefore burns M Plan quota at the $0.015/M card rate, not the $0.15/M fresh-input rate: cache hits are a **quota**
  lever for the office, not only a cash lever.
- Claim: the FAQ also states requests may be throttled when limits are exceeded (recovering in about a minute) and that MiniMax may
  adjust request limits during peak traffic.
- Source: MiniMax pricing overview and M Plan FAQ, seen 2026-11-09, https://platform.minimax.io/docs/pricing/overview and
  https://platform.minimax.io/docs/m-plan/faq — LLM table (M3.1-Flash $0.15/$0.60/$0.015), the M Plan key and credit-pack sections
  quoting the quota-at-pay-as-you-go-price rule; server tools priced separately: `web_search` $0.01/request, MCP `API-vlm` $0.01/request.
- Expected token effect: 0 tokens from the rate card itself — it sets price, not token count. The effect is on how the open **OpenCode
  v2.2.6 cache-TTL session warming** proposal should be judged: yesterday it was rated "money only on the pay-as-you-go route", which
  is now wrong — on an M Plan key a warm cache converts a fresh-input quota draw into a cached-read draw at 1/10 the rate, so warming
  is a quota-burn lever even with no pay-as-you-go billing. Still a proposal: it needs an `opencode.jsonc` edit, and warming's keep-alive
  requests cost tokens themselves, so it must be measured against a cold-cache baseline before any saving is claimed.
- Expected token effect (second): MiniMax's **server-side `web_search` at $0.01/request** (included in all three M Plan tiers) is a
  candidate substitute for pulling raw search results into context — the search runs server-side and the model answers from the results.
  Proposal only: it changes routing and loses the source list, and no office task may be created for it here.
- Risk: medium on the quota reading, and it must not be overstated. The FAQ states the quota-at-pay-as-you-go-price rule; it does **not**
  spell out that prompt-cache reads are deducted at the discounted $0.015 rate, so the 10× quota ratio is an inference from the pricing
  table and must be verified on a real M Plan usage page before any saving is quoted. Peak-traffic limit tightening is a live availability
  risk for the free-first route — an argument for keeping the routing policy simple rather than adding a second speculative path.

## Finding 4 — OpenCode: no new release in the window

- Claim: **no OpenCode release appeared between v2.2.6 (2026-11-06 23:37) and now** — the releases feed is unchanged since
  2026-11-06 22:49 UTC and the changelog's newest entry is still 2026-11-06. No new compaction, prompt-cache, tool-truncation or
  subagent-scoping lever has landed.
- Claim: the v2.2.6 items still untried by the office are MCP connection pooling (`pool: true` — latency, not tokens), the experimental
  Code Mode bytecode VM (`experimental.codemode_vm`, off by default — execution speed, not tokens) and the `websearch.use` policy action.
  None of them cut context.
- Source: OpenCode changelog and releases, seen 2026-11-09, https://opencode.ai/changelog and https://github.com/anomalyco/opencode/releases
  — newest entry `v2.2.6`, 2026-11-06 23:37 UTC; no later tag.
- Expected token effect: 0 tokens. The levers the office cares about all pre-date the last several watches and remain proposals pending a
  config edit: percentage `compaction.buffer` (v2.2.5, 30 Oct), per-provider/model prompt-cache TTLs (v2.2.0, 27 Oct), keyed session
  instructions that avoid busting the prompt cache (v2.2.0), cache-TTL session warming (v2.2.6, 06 Nov).
- Risk: none from inaction. The risk is in **re-reporting v2.2.6 as new** — it was recorded on 2026-11-08; this finding marks an empty
  window rather than re-triage the same item.

## Rules followed

- Proposal-finding task only: no configuration, skill, allow-list, autonomy budget, router policy or provider change was made, and no
  follow-up task was created. Only this document was written.
- MiniMax stays direct on `minimax-coding-plan/MiniMax-M3.1-Flash`: the caveman proxy owns only openai/anthropic/opencode-go and broke
  MiniMax auth; rtk and caveman-native tool output remain the levers.
- Nothing adopted. The rtk v1.2.0 upgrade, the v2.2.6 session-warming config and the MiniMax server-side `web_search` substitution are
  proposals for triage, not changes.
- The watch itself rested on release feeds and vendor documentation; the savings baseline was carried forward from the 2026-11-05
  measurement. The re-verification pass below added the one measurement the watch could not take (the installed rtk version) and read
  the live savings counters.
- No file other than this one was created or modified; no code, configuration, skill, allow-list, autonomy budget or router policy was
  changed.

Verdict: one proposal worth triaging — rtk v1.2.0 stable, for its git `ls-tree` directory folding, upgrade-verified against a
re-baselined savings counter — plus a correction to yesterday's Finding 3, that M Plan quota bills cached reads at the pay-as-you-go
price, which raises the value of the still-unadopted v2.2.6 session-warming proposal; hold the direct MiniMax route, hold caveman's
proxy, revisit 2026-11-10.

## Re-verification 2026-11-09 (task_se9cwb)

Token optimisation watch re-verified against the running office; lever status and proposal-only posture unchanged. What the
re-verification added — the one measurement the watch could not take:

- **Installed rtk is `1.0.1`**, not the 1.1.0 the watch assumed: the office runs two minor versions behind upstream's stable v1.2.0,
  and the savings baseline it compares against was measured on 1.0.1. The `ls-tree` directory-folding lever is therefore worth more
  than the watch priced it, and the upgrade is a larger step than a single minor jump.
- **Installed caveman is `4.0.1`**, so Finding 2's 4.1.0 notes (recovery-store expiry, `forward_headers` failing loudly,
  credential refusal) describe an upgrade the office has not taken, not behaviour it has today.
- **Live savings counters** (`GET /api/agency/savings`, read 2026-11-09): rtk has booked **4.60M tokens saved** (44.2% of a
  4.77M-token baseline) across ~30k commands; **caveman has booked 0 records**, so no caveman compression saving may be claimed and
  Finding 2's insurance value stays hypothetical. This confirms the doc's own claim that caveman is the unmeasured layer.
- **`opencode` is not on PATH in the shell this watch ran in**, so the OpenCode version could not be measured locally; Finding 4 rests
  on the release feed, unchanged.

Nothing was adopted: no config, skill, allow-list, budget or routing change, and no follow-up task. Verdict unchanged — one proposal
worth triaging (rtk v1.2.0), hold the direct MiniMax route, hold caveman's proxy, revisit 2026-11-10.
