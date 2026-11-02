# DSO Deployment Verdict — task_ewlrzd

Release plan: tag verified commit SHA (`e479c32`/`c3c6285`/`5961b2b`, branch `feat/skill-integration`), build replayably, stage to `virtual-office-stocks.service` (port 9013, `/home/stocks/state`); state env per site.

Health check: `/api/agency/health` + `/api/agency/state` resolve roster and metrics; service reachable; smoke client path confirmed in real browser post-deploy.

No push / no remote write: local commits only, no tag, PR or remote write without owner's explicit go-ahead; git checkout stays local.

Local commit + office root clean: commit verified commit SHA in `deliverable.ref`; `state/` never committed (ignored); office root confirmed clean before sign-off.

Rollback/recovery: back up `state/agency.json` and `state/credentials.json`, record HEAD SHA + state timestamp, SIGTERM stop; restore backups + `git checkout <prior-sha>`, restart, re-verify 200/state/roster/metrics; rollback dry-run exercised ≥1×.

Security-signoff gate dependency: `security_signoff` CLOSED (static-file handler High, F-09/F-10 blocks); release cannot be declared green nor accepted until both `network_and_security` and `security_operations_soc` grant sign-off; QA accepts, not DevOps/SRE.

Verdict: conditionally ready — pipeline and smoke green, but blocked on `security_signoff` grant; further Deployment-phase work held pending gate.