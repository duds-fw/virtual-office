# Token Optimisation Watch — 2026-11-30

## Claim
No new token-saving lever verified since 2026-11-29. The only actionable item remains the carried proposal to pin `compaction.background: false` (gated on `opencode --version`).

## Source
Local host files only: `/home/opencode/opencode/CHANGELOG.md` (tops at v2.3.0, 2026-11-13), `/root/.config/opencode/opencode.jsonc` (compaction block unchanged; no `background` key), `/root/.caveman/modules.lock.json` (all modules at `bin-v4.0.1`; no pending upgrade). No network access.

## Expected token effect
Zero new saving proposed. Carried item: a few thousand tokens per compaction event if the live binary is >= v2.3.1; unquantified, and the spend meter currently reads zero.

## Risk
Low. No config, router, budget, skill, or allow-list touched; no follow-up task created. `rtk` + `caveman` remain the baseline; free-first routing unchanged.
No adoptable finding verified for 2026-11-30.