# Token optimisation watch — 2026-11-29

Retrospective, compiled on 2026-12-02 for the 2026-11-29 watch slot. It reuses the 2026-12-01 findings and carried items rather than re-deriving them.

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools only. No config, skill, router, budget, allow-list or agent was changed; no follow-up task created.

## Scope and inputs

Files read, and only these:

1. `docs/business-reports/token-watch-2026-11-28.md` — the house format.
2. `docs/business-reports/token-watch-2026-12-01.md` — the latest findings and carried items, reused as-is.
3. `/home/opencode/opencode/CHANGELOG.md:5` — local version ceiling, **v2.3.0 (2026-11-13)**.
4. `/root/.config/opencode/opencode.jsonc:357-363` — the compaction block.

No shell, no network, no provider page. Nothing below is new evidence; every claim points at the file and line that already carries it.

## Claim

The 2026-11-29 slot adds no lever. The one actionable item is still the background-compaction pin, still blocked on a version that cannot be read offline; upstream only sharpens why the upgrade matters.

**1. Carried — background compaction unpinned (open since 11-19).** v2.3.1 (2026-11-18) writes the near-compaction summary in the background by default, and *"a background summary that ends up unused still costs tokens"* (#64290). The office config sets only `auto`, `keep.tokens: 50000`, `buffer: 20000` — no `background` key (`opencode.jsonc:357-363`). Proposal stands and is **not applied**: add `"background": false`. The trade is latency for tokens; the effect is unquantifiable offline because the instrument is the office ledger, `GET /api/agency/savings`.
- *Source*: `token-watch-2026-12-01.md:9-12`; `compaction.ts:18-21` as cited there; `opencode.jsonc:357-363`.

**2. Carried — upstream reached v2.4.3 (2026-11-29).** v2.4.1 fixed compaction retaining more than `keep.tokens` (#65768) and extra cache cost after a compaction (#65788); v2.4.2 removed ~700 tokens/request from Code Mode tool definitions (#66465) and stopped Plan mode re-adding its reminder after every compaction (#63669); v2.4.3 capped `grep` output at 50 KB (#66927). The local ceiling is still v2.3.0 (`CHANGELOG.md:5`), six releases behind.
- *Source*: `token-watch-2026-12-01.md:7,14-17`; `CHANGELOG.md:5`.

## Checked, no proposal

- **Prompt caching / pricing / compression**: no GPT-6.2 route, no provider price or quota change across v2.3.1–v2.4.3, caveman modules all at `bin-v4.0.1` with no recorded cache-warming gap. Reused unchanged from the 12-01 check (`token-watch-2026-12-01.md:21-23`).

## Watch

One command decides both findings: `opencode --version` against `/root/.opencode/bin/opencode`, a compiled binary with no version file. **≥ v2.3.1** — the pin buys tokens and part of the upgrade is already live; **< v2.3.1** — background compaction was opt-in and off, so the pin buys nothing until the upgrade. The meter (`/home/stocks/state/usage.json`, 2026-12-02) carries no token counter, so no saving can be booked from it (`token-watch-2026-12-01.md:27`).
