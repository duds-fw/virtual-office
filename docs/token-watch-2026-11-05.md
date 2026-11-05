# Token optimisation watch — 2026-11-05

Result (one line): no adoptable change verified; rtk stays the primary measured lever and caveman remains complementary only.

## Finding 1 — rtk effectiveness

- Claim: rtk remains the primary measured token-saving lever for this office.
- Source: office savings API, 2026-11-05: rtk has handled 16,357 commands and saved 2.30M tokens (44.9%); top commands show rtk grep 86.9%, rtk read 91.7%, and rtk ls 97.6-97.9% savings.
- Expected token effect: retaining rtk preserves the cumulative 2.30M tokens saved; replacing it would require independently measured higher per-command savings.
- Risk: none. No rtk configuration or invocation policy was changed.

## Finding 2 — caveman compression layer

- Claim: caveman compression has no measured adoption in the office workload, so it remains complementary only.
- Source: office savings API, 2026-11-05: caveman records 0, tokens before 0, tokens after 0, tokens saved 0; only MCP git usage is 1 call / 125 bytes.
- Expected token effect: 0 tokens from caveman today; any future claim needs a live compression record.
- Risk: do not attribute or rely on caveman savings until measured use exists.

## Finding 3 — provider routing and budget posture

- Claim: no provider pricing, quota, or routing change justifies changing the free-first, direct-MiniMax policy.
- Source: operational observation on 2026-11-05: office spend is 8.06M of 12.00M tokens (66-67%) with the rtk baseline preserved; no provider or router change was observed that alters routing eligibility or native compression ownership, and MiniMax stays direct per the documented caveman-proxy auth break.
- Expected token effect: 0 tokens. Keeping MiniMax direct avoids the documented caveman-proxy auth break.
- Risk: provider output or quota changes may alter this on the next watch; revisit in the 2026-11-06 watch.

## Rules followed

- Proposal-finding task only; no configuration, skill, budget, or router policy was changed.
- No follow-up tasks were created.
- rtk remains the primary measured lever; caveman remains complementary despite zero measured use.
- Office is at 8.06M/12.00M tokens, with the rtk baseline preserved.
