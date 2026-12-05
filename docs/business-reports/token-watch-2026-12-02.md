# Token optimisation watch — 2026-12-02

Compiled on 2026-12-06 for the 2026-12-02 slot (compiled late). It reuses the 2026-12-01 findings and carried items rather than re-deriving them; the upstream v2.4.4/v2.4.5 facts come from the orchestrator's 2026-12-06 fetch and are cited, not re-derived.

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools only. No shell, no config change, no skill change, no allow-list / budget / router-policy edit, no follow-up task. One file written.

## Scope and inputs

Read, and only these:

1. `docs/business-reports/token-watch-2026-12-01.md` — latest findings and carried items, reused as-is.
2. `docs/business-reports/token-watch-2026-11-29.md` — house format, the two carried claims.
3. `/home/opencode/opencode/CHANGELOG.md:5` — local ceiling, **v2.3.0 (2026-11-13)**.
4. `/root/.config/opencode/opencode.jsonc:377-383` — the compaction block, read only.
5. `/home/stocks/state/usage.json` — the office meter, read only.

## Claim

**1. Carried — background compaction unpinned. STILL OPEN since 2026-11-19.**
- *Claim*: the compaction block never pins `background`; upstream says a background summary that ends up unused still costs tokens. The proposal is one line: `"background": false`.
- *Source*: `opencode.jsonc:377-383` — `auto` true, `keep.tokens` 50000, `buffer` 20000, no `background` key anywhere in the file. Upstream v2.3.1 (2026-11-18) #64290, `https://opencode.ai/changelog`, carried at `token-watch-2026-12-01.md:9-10`.
- *Effect*: one summary written and never consumed per compaction event, a few thousand tokens each (bound carried from 2026-11-27). The office's per-tick sessions rarely use a summary pre-written at tick end, so the loss sits on the small-window free routes, not the 1M default (`opencode.jsonc:535-541`). Not bookable offline: the meter carries no token counter; the instrument is the ledger `GET /api/agency/savings`, not called this tick.
- *Risk*: low; the trade is the schema default's own (latency for tokens). On a pre-v2.3.1 binary the key is ignored, not fatal, and buys nothing. Proposal only, unapplied.

**2. Carried — the version gap. STILL OPEN, and wider.**
- *Claim*: local ceiling unchanged at v2.3.0 while upstream is v2.4.5 — seven releases behind (v2.3.1 … v2.4.5), two more than the six behind on 12-01.
- *Source*: `CHANGELOG.md:5`; `https://opencode.ai/changelog/v2.4.5` (2026-12-04), `https://opencode.ai/changelog/v2.4.4` (2026-12-03). **NEW since 12-01**: v2.4.4 and v2.4.5 did not exist at the 12-01 check, whose head was v2.4.3.
- *Effect*: as on 12-01 — v2.4.1 makes `keep.tokens: 50000` real (#65768) and drops post-compaction cache cost (#65788); v2.4.2 removed ~700 tokens per request of Code Mode definitions (#66465); v2.4.3 capped `grep` at 50 KB (#66927). **NEW in v2.4.4**: keeping both ends of truncated shell output (#67159, #67421, #67666) is fidelity, not saving — it removes the office's second large read to find a tail.
- *Risk*: medium, unchanged in kind — wider blast radius than a config line (`token-watch-2026-12-01.md:17`); one attended step, `opencode --version` before and after.

**3. NEW since 12-01 — token counts are wrong on exactly the turns the compaction lever touches.**
- *Claim*: v2.4.4 "Kept assistant message token counts accurate to context size across Anthropic fallback and compaction turns while preserving billed cost accuracy" (#67833). The office's default model is Anthropic-family (`opencode.jsonc:535-541`), so these are the office's turns; the fix saves nothing, it makes them countable.
- *Source*: `https://opencode.ai/changelog/v2.4.4`, #67833.
- *Effect*: none directly; it is the precondition for measuring claim 1 — after the upgrade the ledger can price fallback and compaction turns, moving the background-compaction saving from a guess to a readable line.
- *Risk*: none to adopt (it ships with the upgrade); the live risk is trusting today's fallback/compaction token numbers, which the local meter cannot detect.

Beyond claims 2 and 3, nothing new in v2.4.4/v2.4.5 is worth adopting for this slot.

## Checked, no proposal

- **Blob API SHA-256 dedup** (#67662) — experimental Blob API; the office compresses with caveman.
- **Managed policy actions** `experimental.tool.auto` / `experimental.permission.save` (#67687, #67867) — policy surface, out of scope here.
- **`session.http.request` answering model requests** (#67635) — needs a plugin; the office's only plugin is `opencode-v2-kiro-auth` (`opencode.jsonc:532-534`), an auth plugin, and no code change is permitted.
- **Code Mode catalog plus `search`** (#68086) — context shape, not a lever the office pulls; this session already runs a partial catalog plus `search`, which pins no version.
- **ripgrep 16.0.0** (#66856), **last-session default model** (#68099), **models.dev recommended API** (#67250) — tool version and routing defaults; no effect on the office's explicit routes.
- **Prompt caching / pricing / compression** — reused from 12-01 (`token-watch-2026-12-01.md:21-23`): no GPT-6.2 route, no price or quota change in v2.3.1–v2.4.5, caveman at `bin-v4.0.1`.

## Watch

One command decides claims 1 and 2: `opencode --version` against `/root/.opencode/bin/opencode` (compiled binary, no version file) — the live version is not verifiable offline.

- **≥ v2.3.1** → background compaction is default-on and the `"background": false` pin buys tokens.
- **< v2.3.1** → it was opt-in and off, so the pin buys nothing until the upgrade, and the same check says whether the v2.4.x fixes are live at all.

Claim 3 is readable only after that upgrade, and not from the local meter: `/home/stocks/state/usage.json` (2026-12-06; `stepsToday` 8, `queuedStepsToday` 0, two `hourly_tick_cap` refusals — `usage.json:2-4,69-71`) carries step, tick and refusal counts only — no token counter, no cost, no context size. No saving is bookable from it; the instrument is the ledger `GET /api/agency/savings`, read once after the upgrade.
