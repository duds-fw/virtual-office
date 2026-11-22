# Token optimisation watch — 2026-11-22

Result (one line): Nothing new is worth adopting today — spend is 64,174 tokens (0.1% of cap); OpenCode shipped nothing after v2.3.2 (2026-11-18), whose caching fix misses the office's MiniMax route; one of the 14 free candidates was deprecated upstream; provider rates are unchanged; rtk's new stable fixes the hook the office has not installed; caveman is unchanged — rtk's 6.6M tokens saved stays the only measured lever.

## Current state of the office (measured 2026-11-22)

- **Spend today: 64,174 of the 48,000,000 daily cap (0.1%).**
  Per-role cap 4,000,000; only `orchestrator_lead` has spent.
- **OpenCode in production: v2.3.0** (`/root/.opencode/bin/opencode`), two patches behind upstream v2.3.2.
  Active model `minimax-coding-plan/MiniMax-M3.1-Flash`.
- **14 free candidates**: `ollama-cloud/beam`, `ollama-cloud/gemma4:31b`, `ollama-cloud/gpt-oss:20b`, `ollama-cloud/gpt-oss:120b`,
  `ollama-cloud/nemotron-3-super`, `ollama-cloud/nemotron-3-ultra`, `pollinations/openai-fast`, `opencode/big-pickle`,
  `opencode/beam-free`, `opencode/glm-5.3-flash-free`, `opencode/deepseek-v4.1-flash-free`, `opencode/flint-40b-free`,
  `opencode/mimo-v2.6-flash-free`, `opencode/nemotron-3.5-lightning-free`.
- **Prefer order** (`config/model-policy.json`): `ollama-cloud/gpt-oss:20b` → `ollama-cloud/nemotron-3-super` →
  `pollinations/openai-fast` → paid `minimax-coding-plan/MiniMax-M3.1-Flash`.
- **rtk counter** (`rtk gain`, read 2026-11-22): 44,528 commands, input 15.1M, output 8.5M,
  **6.6M saved = 43.8% of baseline**, 1,420 oversized outputs excluded, 108m8s exec time, avg 145ms.
  rtk also reports *"No hook installed — run `rtk init -g`"*: the automatic hook is off, so all 6.6M saved comes from
  per-command use.
- **Router failure handling (committed this week):** failed candidate → 10-minute cooldown; transient failure parks only its
  own candidate for a shorter window; quota refusal exhausts every model of that provider; unavailable model exhausts only
  that model; a failure of the office's own opencode CLI exhausts no candidate.
- **Candidate health is in memory, not in a file**, so per-candidate failure counts are not observable from a file.
- **caveman:** `caveman_compress` / `caveman_retrieve` / `caveman_toon_encode`; owns only the `openai`, `anthropic` and
  `opencode-go` proxy routes; `minimax-coding-plan` stays on the direct API path.
  No caveman saving was measured today — **not established**.

## Finding 1 — OpenCode shipped nothing after v2.3.2, and its caching fix misses the office

**Claim:**
- The newest upstream entry is **v2.3.2 (2026-11-18)**, "GPT-6.2 Prompt Caching"; nothing newer is in the changelog.
- GPT-6.2 models do not cache a system prompt sent in the Responses `instructions` field, so every step re-billed it as
  uncached input; OpenCode now sends it as a leading developer message on every Responses route (OpenAI, Copilot, Zen,
  Azure, OpenRouter), cached from the second step on.
- The office runs v2.3.0, so it has neither v2.3.1 (background compaction, whose unused summaries still cost tokens) nor v2.3.2.
- It does not apply here: the active model is MiniMax-M3.1-Flash, not GPT-6.2 and not on a Responses route, and Console's
  MiniMax M3 is served over `/inference/openai/v1/chat/completions`.

**Source:** https://opencode.ai/changelog (v2.3.2 entry, fetched 2026-11-22); https://opencode.ai/docs/zen/ (route, fetched 2026-11-22).

**Expected token effect:** Zero for the office today.
- 64,174 tokens bill at MiniMax's published rates ($0.15/M input, $0.60/M output, $0.015/M cached read) as $0.0096,
  $0.0385 and $0.0010 — under four cents for the whole office.
- rtk's 6.6M non-billed context tokens are ≈103× that, so local compression, not provider caching, moves a number this small.

**Risk:**
- (a) Proposal only; nothing was changed.
- (b) Upgrade in a safe restart window, never mid-session, or running subagents abort.
- (c) v2.3.1 buys its background-compaction cost with no measured saving at 0.1% of cap.
- (d) If the office later routes to GPT-6.2 on a Responses route, v2.3.2 becomes the floor — a future condition.

## Finding 2 — `opencode/glm-5.3-flash-free`, one of the 14, was deprecated upstream on 2026-11-18

**Claim:**
- The Console deprecated table now lists **"GLM-5.3-Flash Free — November 18, 2026"**, with "Inkling 2 Small Free",
  "GLM 5.2" and "GLM 5.1" dated November 19, 2026.
- `GLM-5.3-Flash Free` is gone from the Console model and pricing tables; the paid `GLM 5.3 Flash` remains $0.15/$0.50/$0.03
  (input/output/cached read).
- It is one of the office's 14 candidates, so 6 of the 7 Zen-side free candidates remain listed and one is gone.
- A new free model appeared, **Tidepool Alpha Free** (Free/Free/Free), not in the office's list; its privacy entry says
  collected data is retained and used to improve the model. Zen's free set is 12 models, all Free/Free/Free.

**Source:** https://opencode.ai/docs/zen/ (pricing table, "Free models", "Privacy" and "Deprecated models", fetched 2026-11-22).

**Expected token effect:** Zero by itself — the router skips a dead candidate and falls through to the paid model.
- The free branch's ceiling is the office's entire bill: even a fully free day saves $0.0096–$0.0385 at today's volume.
- Its real value is which model answers, not what the office spends today.

**Risk:**
- (a) Proposal only; the candidate list is router policy and is unchanged here.
- (b) The free set churns without notice — four deprecations dated 2026-11-17, 11-18 and 11-19 sit in one table, so a free
  branch needs periodic re-checking, not a one-time write.
- (c) Privacy: Big Pickle, Tidepool Alpha, Iceman and Flint 40B may retain and use data to improve the model (Flint 30 days);
  Beam retains 30 days; the Nemotron endpoints are trial-use-only; zero-retention are DeepSeek V4.1 Flash, MiMo-V2.6-Flash,
  Hy4 flash, LongCat 2.5 (100 req/day, China) and Jev 1.13. Client work must not route to the retaining models.
- (d) `dec_e6i6m` (free tier exhausted account-wide; stay on the paid fallback) stands; re-opening it is the owner's call.

## Finding 3 — Ollama prices the office's own candidates and states a zero-retention commitment

**Claim:**
- The $0 tier is still "Pay per token for every cloud model", no subscription, 3 concurrent requests — so the office's
  `ollama-cloud/*` failures remain a credits problem, not a pricing one. Team ($500/mo, $1,000 shared credits, 10 concurrent)
  is still listed and the table prices 24 cloud models.
- Office candidates (input/cached/output): `gpt-oss:20b` $0.07/$0.035/$0.30, `nemotron-3-super` **$0.015**/$0.015/$0.60,
  `nemotron-3-ultra` $0.10/$0.10/$3.00, `gpt-oss:120b` $0.15/$0.014/$0.60, `gemma4` $0.14/$0.05/$0.40, `beam` $0.125/$0.015/$0.40.
- `minimax-m3.1-flash` on Ollama is still $0.15/$0.015/$0.60, identical to first-party MiniMax. Off-peak still halves
  `deepseek-v4.1-flash` to $0.15/$0.003/$0.60 (outside 12:00–18:00 UTC on weekdays, all day on weekends).
- Privacy: "Prompt or response data is never logged or trained on", and Ollama requires "no logging, no training, and zero
  data retention policies in place" from its hosting partners.

**Source:** https://ollama.com/pricing (model pricing table, plan tiers, "Privacy", fetched 2026-11-22).

**Expected token effect:**
- `nemotron-3-super` at $0.015/M input is 10× cheaper than `gpt-oss:20b`'s $0.07/M, equal to MiniMax's cached-read rate,
  and already the office's second prefer-order candidate; moving it first is worth 0.064174M × ($0.07 − $0.015) = $0.0035 a day.
- `mimo-v2.6-flash` at $0.0028/M cached beats MiniMax's $0.015/M by 0.064174M × $0.0122 = $0.0008 a day.
- Cents, because the office is at 0.1% of cap; the leverage is a funded free branch making paid the fallback, not the default.

**Risk:**
- (a) Funding Ollama is an owner spend decision, out of scope here.
- (b) The branch's end-to-end health is **not established** today: router health lives in memory and was not read; the
  2026-11-18 record reported the other `ollama-cloud/*` candidates failing on an unreachable local server
  (`127.0.0.1:4099`), not re-checked today.
- (c) Off-peak is a wall-clock property, not an office behaviour.
- (d) Ollama's zero-retention commitment covers Ollama-routed traffic only; a privacy-hardened ladder is an owner decision.

## Finding 4 — rtk's new stable fixes the hook the office has not installed; caveman is unchanged

**Claim:**
- rtk's latest **stable** is **v1.2.1 (2026-11-19)** (the `latest` tag points at it); the newest tag is
  `dev-1.2.2-rc.664` (2026-11-21). The rc entries since are docs, telemetry and dependency work — no change to the
  `grep`, `read`, `ls` or `git` filters the office relies on.
- v1.2.1's relevant entries: `init: match legacy rtk-rewrite hook as executable invocation` (#4427), `hooks: preserve
  compound user hook entries`, `hook: check integrity before fallback execution`, `opencode: resolve rtk binary path for
  GUI-launched OpenCode`.
- The office's rtk reports *"No hook installed — run `rtk init -g`"*, so all 6.6M saved tokens came from commands the agent
  explicitly wrapped.
- caveman's feed is unchanged: newest release `v0.1.1` (2026-06-25), feed last updated 2026-06-25. That note lists the
  public repo's own tools (`condense_git`, `condense_log`), not the `caveman_compress` / `caveman_retrieve` /
  `caveman_toon_encode` surface the office's caveman exposes, so no release can be said to change the office's compression.

**Source:** https://github.com/rtk-ai/rtk/releases.atom and https://github.com/standardbeagle/caveman-mcp/releases.atom (both fetched 2026-11-22).

**Expected token effect:**
- rtk: 6.6M tokens saved over 44,528 commands ≈ 148 per command; 1,420 oversized outputs (3.2%) were excluded and their
  token volume is **not established**.
- The denominator matters: 6.6/15.1 = 43.7% on the reported 15.1M input figure, 6.6/23.6 = **28.0%** on combined
  input+output, while rtk reports 43.8% — quote the percentage with its basis.
- If the hook covered traffic that passes unwrapped today, the rate would be the same 43.8% on it, but that traffic's size
  is **not established**: the counter reports only the 44,528 commands rtk saw. caveman: zero — nothing to credit.

**Risk:**
- (a) `rtk init -g` changes host shell behaviour for every command, including ones no agent wraps — an owner-level
  environment change, not proposed for execution here.
- (b) The office's installed rtk version is **not established** (today's measurement gave counters and the missing hook, not
  a version), so the hook fixes cannot be assumed present.
- (c) `tracking.history_days` becoming configurable means a future `rtk gain` may read a different window, breaking
  comparability of the 44,528-command figure.
- (d) The caveman check is best-effort, not proof: the office's caveman is likely a private or local build this public
  repository does not represent.
- (e) `minimax-coding-plan` must stay on the direct API path; caveman owns only `openai`, `anthropic` and `opencode-go`.
  No action is proposed, so the downside is a missed improvement, not a regression.

## Finding 5 — The router's failure semantics decide where today's tokens bill; per-candidate health is not observable

**Claim:**
- The router (model-router.js + `config/model-policy.json`, read 2026-11-22) applies a 10-minute cooldown for a failed
  candidate, a shorter candidate-only park for a transient failure (timeout, no response), provider-wide exhaustion on a
  quota refusal, model-only exhaustion when a model is unavailable, and no exhaustion when the office's own opencode CLI fails.
- The quota rule governs today's billing path: the office's `ollama-cloud/*` candidates fail for want of credits — a quota
  refusal — so every Ollama model leaves the ladder in one event and traffic lands on the paid fallback.
- MiniMax-M3.1-Flash is still $0.15/M input, $0.60/M output, $0.015/M cached read; MiniMax-M3 is still "Permanent 50% off"
  $0.30/$1.20/$0.06 (≤512K) — dearer than M3.1-Flash on every tier, not a cheaper default.

**Source:** office measurement of model-router.js and config/model-policy.json, read 2026-11-22 (the office's own code; no
external URL); rates https://platform.minimax.io/docs/pricing/overview (fetched 2026-11-22).

**Expected token effect:**
- The paid fallback bills today's 64,174 tokens at 0.064174M × $0.15/M = $0.0096 (all input), × $0.60/M = $0.0385 (all
  output), × $0.015/M = $0.0010 (all cached read).
- The 10-minute cooldown exceeds any single office work unit, so one quota refusal parks the free branch for the rest of
  that unit: expensive in share terms even when the amount is under four cents.

**Risk:**
- (a) Per-candidate failure counts are **not established** today: router health is in memory, not a file, and no router
  health read was part of today's measurement, so `pollinations/openai-fast`, third in the prefer order, has unknown health.
- (b) Provider-wide exhaustion on a quota refusal removes six candidates at once, so redundancy is narrower than the
  candidate count suggests.
- (c) MiniMax's per-request server tools ($0.01 each) sit outside the office's token counters, and the `minimax-coding-plan`
  billing shape is **not established** by published per-token rates.
- (d) No router, allow-list, budget or policy change is proposed or made.

## What the office should not do

- Do not route `minimax-coding-plan` through the caveman proxy; it stays on the direct path.
- Do not treat the free branch as a live lever today: `opencode/glm-5.3-flash-free` is deprecated upstream and
  `dec_e6i6m` stands; re-opening the free tier is the owner's call.
- Do not install the global rtk hook (`rtk init -g`) from a watch task; it changes host shell behaviour for every command,
  and the office's rtk version is not established.
- Do not quote rtk's 43.8% without its basis (43.7% on 15.1M input; 28.0% on 23.6M input+output).
- Do not read the Console table's discounted rows as a verified price change: today's DeepSeek V4.1 Flash cached read reads
  $0.0024/M where the 2026-11-18 record cited $0.006/M.
- Do not change router policy, `opencode.jsonc`, `config/model-policy.json`, budgets, skills, allow-lists or code from this
  task; this document is the only file written.
- Do not restart OpenCode mid-session to take v2.3.1/v2.3.2; schedule a normal restart window.
