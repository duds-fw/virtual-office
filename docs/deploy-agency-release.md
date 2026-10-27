# Deploy Agency Release

Companion to the office's standing pipeline (Registration → Triage → Planning → Delivery → Acceptance → Done). This runbook covers the DevOps/SRE deployment of the agency release: executing the Deployment gate recoverability check, running smoke tests against the live service, rolling out to the owner's environment, orchestrating rollback on failure, and verifying observability before sign-off.

- **Release**: tag the verified commit SHA in `deliverable.ref`, build the artefact replayably, and stage it in the deployment target environment; never push, tag a release, or write to a remote without the owner's explicit go-ahead.
- **Smoke tests**: hit `/api/agency/health` and `/api/agency/state`, confirm roster and metrics resolve, and exercise the critical path the client sees end-to-end in a real browser before declaring green.
- **Rollout**: apply the release progressively per region/environment, keep old state files untouched and server-owned, and re-verify health after each increment.
- **Rollback**: restore prior image and prior state from the last tagged release; confirm `state/` stays uncommitted, no remote mutations occurred, and the service is reachable on the previous version.
- **Monitoring**: tail logs for errors and SLA degradation, assert token budget is not blown, and confirm alerts fire into the owner channel for any regression.

Acceptance check: deployment lands, smoke tests green, observability clean, and rollback plan already exercised at least once — signed off by QA, not by the DevOps/SRE who performed the release.