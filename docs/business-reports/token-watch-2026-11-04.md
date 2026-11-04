# Token Watch — 2026-11-04

- Scope: unattended tick; file-write only, no commands run, no secrets read.
- New tools adopted: none.
- Config touched: none; no external release-note evidence claimed.
- Token budget baseline: 1,000,000 tokens/role/day.
- Locally inspectable token-control surfaces:
  - rtk wrappers: ls, read, grep, rg, find, git, diff, json, tree, wc, docker, kubectl, log
  - caveman handles: compress, toon_encode, toon_decode, retrieve, stats
- Findings (proposals only, no changes applied):
  1. Keep current rtk/caveman surfaces unchanged; no new adoption proposed.
  2. No config change proposed; routing held as-is pending owner review.
  3. Re-verify local availability of each handle before the next tick.
- Verdict: no action required this tick; surfaces and baseline unchanged.