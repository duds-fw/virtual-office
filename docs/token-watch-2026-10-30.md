# Token optimisation watch — 2026-10-30

Result: no adoptable change verified in this run; rtk + caveman remain the
baseline optimisation layer.

Finding 1 — rtk effectiveness (checked 2026-10-30)
- rtk remains the primary measured lever: 666.7K tokens saved across 6,439
  commands.
- rtk read: 826 commands, 12.5M raw-equivalent tokens, 97% reduction.
- rtk grep: 2,194 commands, 4.6M raw-equivalent tokens, 57.2% reduction.
- No replacement or configuration change is justified.

Finding 2 — caveman compression layer (checked 2026-10-30)
- Caveman proxy currently reports 0 records and 0 tokens saved in this office
  snapshot.
- Treat rtk savings as measured and keep caveman as the complementary
  output-side layer; do not attribute savings to caveman from this check.
- No over-filtering or configuration change is justified.

Finding 3 — provider routing and budget posture (checked 2026-10-30)
- MiniMax stays on its direct provider path; do not route it through caveman.
- Current orchestrator budget pressure is a usage-pressure observation, not an
  adoptable routing, pricing, quota, or configuration change.

Rules followed:
- This is a proposal-finding task only; no configuration was changed.
- No follow-up tasks created.
- No provider calls, model session actions, or budget changes were made.
- rtk + caveman remain the baseline for token optimisation.
