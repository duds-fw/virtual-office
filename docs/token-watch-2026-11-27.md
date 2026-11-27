# Token optimisation watch — 2026-11-27

Result (one line): Nothing new to adopt today — no OpenCode, rtk or caveman release and no MiniMax pricing entry carries the date 2026-11-27, so yesterday's v2.4.2 proposal is unchanged and still open with the owner; what is worth the office's attention today is its own spend (5% of the daily cap, 58% of one role's cap, all on `orchestrator_lead`) and the paid plan's own quota limit being reached at 07:45 CST, while every per-day saving counter stays **not established**.

*Every finding below is a proposal. This document changes no configuration, code, policy or budget — it is the only file written.*

*Corrected by the lead at 08:11 CST, after the delegate's read: the serving-process line named the process that was serving before the office's 08:05:33 CST restart onto `4d11be0`. No other line changed; the delegate's own findings and sources stand.*

*Superseded by the lead at 08:33 CST: the per-day saving counters are established. `rtk gain -p -d` gives them (the office's own tree, 2026-11-27: 51 commands, 12,359 tokens saved, 66.2%), and the office's own report now counts one period and names it. The Result line above was true of what had been measured when this record was written; see `docs/office-service-restart-2026-11-27.md`, Finding 10.*

## Current state of the office (measured 2026-11-27, 08:09 CST)

- **Office spend today: 2,316,583 tokens** of the **48,000,000** daily cap (5%), all of it role `orchestrator_lead` — 58% of that role's **4,000,000** per-role cap. Source: the office spend ledger, read 2026-11-27 at 08:09 CST. The ledger reports the current day only, so per-day figures for earlier days are **not established**.
- **The same ledger read earlier today stood at 83,432 tokens (0.2%)**. Source: `docs/token-watch-2026-11-26.md` line 12 (read 2026-11-27 at 08:09 CST). Both readings are the same local day; the gap is the burn between the two reads.
- **OpenCode in production: v2.3.0** (`/root/.opencode/bin/opencode`). Source: the lead's measurement, 2026-11-27. The upgrade to v2.4.2 is an open proposal to the owner, not a decision.
- **The serving process is MainPID 3235115, started 2026-11-27 08:05:33 CST** (`NRestarts=0`), serving commit `4d11be0` (one owner of the credential rule) — the office's git HEAD moved today, and the process was restarted once onto that commit. Source: `docs/office-service-restart-2026-11-27.md` line 11, read 2026-11-27 at 08:11 CST.
- **rtk** reports *"No hook installed — run `rtk init -g`"*: the automatic global hook is off, so all rtk saving comes from per-command use, and the global counter is cumulative. Source: the lead's measurement, 2026-11-27. The rtk figures for **2026-11-27 alone are not established** — the counter covers all time, not today.
- **caveman** owns only the `openai`, `anthropic` and `opencode-go` proxy routes; `minimax-coding-plan` must stay on the direct API path (routing it through the caveman anthropic proxy broke auth). Source: the lead's measurement, 2026-11-27. The office's active model is therefore outside caveman's coverage, so chat compression applies to none of today's office traffic; **the caveman saving for today is not established** (no per-day counter).
- **Provider refusal at 07:45 CST:** *"The Token Plan usage limit has been reached. To avoid interruption, please upgrade your plan or buy credits…"*. The office queued that tick as owed work (the queue path working, not a defect) and served later ticks on the paid fallback. Source: the lead's measurement, 2026-11-27 at 07:45 CST.
- **Upstream today:** no OpenCode release dated 2026-11-27 (newest `v2.4.2`, 2026-11-26); rtk's newest release is the prerelease `dev-1.3.0-rc.678` (2026-11-25) and its newest stable is `v1.2.1` (2026-11-19); caveman's newest release is `v0.1.1` (2026-06-25); MiniMax's pricing page carries no entry dated 2026-11-27. Sources and read time in Finding 1.
- **Not established today:** the number of requests the office issued; the per-candidate router health; how much of today's 2,316,583 tokens was billed to the paid plan rather than to a free candidate; and whether MiniMax published an incident or rate-limit change today — the MiniMax status pages' incident list is rendered client-side and was not observable in the fetched HTML, so absence there is not evidence of absence.

## Finding 1 — Upstream published nothing on 2026-11-27; there is nothing new to adopt today

**Claim:** As of 08:09 CST on 2026-11-27 no OpenCode release, no rtk release, no caveman release and no MiniMax pricing entry carries today's date. Yesterday's v2.4.2 finding therefore stands unchanged — the office is still five releases behind on v2.3.0 (`v2.3.1`, `v2.3.2`, `v2.4.0`, `v2.4.1`, `v2.4.2` all newer) — and this watch proposes no new adoption.

**Source:** https://api.github.com/repos/sst/opencode/releases — newest `v2.4.2`, published 2026-11-26T00:59:05Z — and https://opencode.ai/changelog (carries a `2026-11-26` entry, no `2026-11-27` entry); https://api.github.com/repos/rtk-ai/rtk/releases — newest overall `dev-1.3.0-rc.678`, published 2026-11-25T02:40:29Z, newest non-prerelease `v1.2.1`, published 2026-11-19T17:49:33Z — corroborated by https://github.com/rtk-ai/rtk/releases.atom; https://github.com/standardbeagle/caveman-mcp/releases.atom — newest `v0.1.1`, updated 2026-06-25T04:48:47Z, so nothing since June 2026; https://platform.minimax.io/docs/pricing/overview — no `2026-11-27` entry, the page lists `MiniMax-M3.1-Flash`. All read 2026-11-27 between 08:08 and 08:09 CST.

**Expected effect:** None today. The tokens v2.4.2 removes from every request carrying the image tools (yesterday's finding) remain unrealised while the office runs v2.3.0; the proposal stays where it was — with the owner.

**Risk:** Reading a quiet upstream day as clearance to drop the open v2.4.2 proposal. The five-release gap and its saving are unchanged, and the upgrade remains the owner's decision, not this watch's.

## Finding 2 — Today's spend is 5% of the daily cap and 58% of one role's cap, all of it on `orchestrator_lead`

**Claim:** Every token the office spent today was spent by `orchestrator_lead`: 2,316,583 of the 48,000,000 daily cap, and 2,316,583 of that role's 4,000,000 per-role cap. Whether the per-role cap binds before the local day ends is **not established** — the ledger reports the current day only and keeps no time series, so no hourly rate survives to project from, and none is estimated here.

**Source:** the office spend ledger, read 2026-11-27 at 08:09 CST; the earlier reading of the same day (83,432 tokens) from `docs/token-watch-2026-11-26.md` line 12, read 2026-11-27 at 08:09 CST; the caps and the refusal rule ("every role that exceeds its budget is refused further work until the next local day") from `AGENTS.md` §"Token discipline (strict)", read 2026-11-27.

**Expected effect:** None by itself. The proposal is that the 4,000,000 per-role cap be treated as the nearest binding constraint on today's traffic and read from the ledger as the day runs — a cap breach would stop that role's work until the next local day, so the number is worth watching even though no mechanism is proposed here.

**Risk:** Over-reading a single cumulative figure: 2,316,583 tokens is the day's total so far, not a rate, and this watch does not project one. Equally, do not let a plan for this role's remaining budget turn into a claim about what the office should spend — that is an owner decision.

## Finding 3 — The paid plan behind the fallback was refused at 07:45 CST, so the free-first order did not keep today's traffic off the paid plan

**Claim:** The office's paid fallback provider refused a tick at 07:45 CST with *"The Token Plan usage limit has been reached…"*. The office queued that tick as owed work and then served later ticks on the paid fallback, so today's traffic did reach the paid plan and met its ceiling. How much of the day's spend was charged there is **not established** — the ledger records spend per role, not per provider.

**Source:** the provider refusal message and the queue behaviour, as measured by the lead on 2026-11-27 at 07:45 CST; the day's spend from the office spend ledger, read 2026-11-27 at 08:09 CST.

**Expected effect:** None today — the queue absorbed the refusal, so no work was lost and no token was saved. The proposal is to the owner: the paid plan's usage limit, not the office's token budget, was the hard ceiling on the fallback branch today, and the office's free candidates are the only thing that keeps the office off that ceiling.

**Risk:** Treating the refusal as a defect to repair — the queue path did what it exists for — or quoting the day's 2,316,583 tokens as the paid plan's bill, which the ledger does not support.

## Finding 4 — The office's saving counters still cannot answer "what did today save?"

**Claim:** rtk's counters are global and cumulative and its global hook is off; caveman does not cover the office's active model; no request counter survives the day. rtk's, caveman's and the office's per-day token saving for 2026-11-27 are therefore **not established**, and no number is estimated here.

**Source:** rtk's *"No hook installed"* line and caveman's route ownership (the lead's measurement, 2026-11-27); the absence of a request counter (`docs/token-watch-2026-11-26.md` line 17, read 2026-11-27 at 08:09 CST).

**Expected effect:** None — this records the measurement gap so today's figures are not invented. The proposal is that only the owner can decide to install the global hook (`rtk init -g`), which is what would give rtk per-day numbers; this watch does not and will not do it.

**Risk:** Quoting yesterday's cumulative rtk reading as today's, or reading "no hook" as a missing office configuration — it is a host-level choice.

## What the office should not do

- Do not treat a quiet upstream day as clearance to drop the open v2.4.2 proposal; it is still the owner's decision.
- Do not quote a per-day rtk, caveman, request or candidate-failure figure for 2026-11-27 — those counters are cumulative, in memory, or absent.
- Do not install the global rtk hook (`rtk init -g`) from this task; it changes host shell behaviour for every command.
- Do not route `minimax-coding-plan` through the caveman proxy; it stays on the direct path and outside caveman's routes.
- Do not read the 07:45 CST plan refusal as a queue defect or a routing fault; the queue did what it is for.
- Do not quote the 2,316,583-token figure as the paid plan's bill, or project it into an end-of-day total.
- Do not quote the MiniMax status pages as evidence that no incident occurred today; their incident list was not observable in the fetched HTML.
- Do not change router policy, `opencode.jsonc`, `config/model-policy.json`, budgets, skills, allow-lists or code from this task; this document is the only file written, and every finding above is a proposal.
