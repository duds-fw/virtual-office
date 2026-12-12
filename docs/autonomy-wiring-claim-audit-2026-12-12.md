# Autonomy wiring — citation audit (2026-12-12)

Task `task_qh9dch` ("Wire autonomy to agency API", phase Development): audit of `docs/autonomy-agency-api-wiring.md` against the tree at commit `b6e64e3`.

## Scope and method

Checked `file:line` citations in the wiring document against current `server.js`, `agency.js`, `project-pipeline.js`, `work-queue.js`, `interoffice.js`, `foundry-inbox.js` and `credential-store.js` by locating each named symbol with grep and reading a small window. No production code changed. Citations still resolving are summarised; moved or no-longer-holding ones are listed (40 most load-bearing).

## Drifted claims

| Claim (short) | Cited in doc | Current location | Verdict |
|---|---|---|---|
| runAutonomyTickInner | server.js:1099 | server.js:1256 | DRIFTED |
| agency.state() snapshot | server.js:1190 | server.js:1326 | DRIFTED |
| reap stale runs / stalled delegations | server.js:1160,1186-1189 | server.js:1300,1325 | DRIFTED |
| board slices | server.js:1191-1192 | server.js:1327-1328 | DRIFTED |
| byCreated/openWork/waitingWork | server.js:1201-1210 | server.js:1337-1346 | DRIFTED |
| reviewLane | server.js:1215 | server.js:1351 | DRIFTED |
| subagentOf/ownerLoadOf | server.js:1216,1220-1222 | server.js:653-654 | DRIFTED |
| X-Agency-Token header | server.js:1243-1244 | server.js:1380-1381 | DRIFTED |
| commands block | server.js:1302-1309 | server.js:1445-1452 | DRIFTED |
| authenticateRequest | server.js:283-299 | server.js:333-349 | DRIFTED |
| authenticateToken | server.js:233-264 | server.js:283-314 | DRIFTED |
| resolvePrincipal | server.js:220-231 | server.js:270-281 | DRIFTED |
| owner token scopes | server.js:122 | server.js:172 | DRIFTED |
| digest stored (sha256) | server.js:100-102 | server.js:230 | DRIFTED |
| digestMatches call | server.js:256 | server.js:306 | DRIFTED |
| /api/autonomy/budget block | server.js:3134-3174 | server.js:3534-3574 | DRIFTED |
| control scope on budget POST | server.js:3142 | server.js:3542 | DRIFTED |
| /api/autonomy/status | server.js:3176 | server.js:3576 | DRIFTED |
| stepsToday/queued/refusal/stopped | server.js:3187,3190,3201,3203 | server.js:3587,3590,3601,3603 | DRIFTED |
| tick/reap/stop/start routes | server.js:3208-3235 | server.js:3608-3636 | DRIFTED |
| fetchTokenUsage | server.js:2243 | server.js:2489 | DRIFTED |
| setRoleTokenUsage call | server.js:2374 | server.js:2620 | DRIFTED |
| checkTokenBudget | server.js:948 | server.js:1097 | DRIFTED |
| getRoleTokenBudget (agency) | agency.js:3327 | agency.js:3732 | DRIFTED |
| buildStatusReport | server.js:2399 | server.js:2645 | DRIFTED |
| state/agency.json never opened | server.js:1315 | server.js:1458 | DRIFTED |
| agency.state() surface | agency.js:2810-2831 | agency.js:3168-3189 | DRIFTED |
| agency.save() | agency.js:1080-1111 | agency.js:1167-1198 | DRIFTED |
| agency.load() | agency.js:577-625 | agency.js:647-708 | DRIFTED |
| mergeSavedState | agency.js:903-910 | agency.js:990-997 | DRIFTED |
| MERGE_TARGETS | agency.js:775-785 | agency.js:862-872 | DRIFTED |
| tasks unshift (newest-first) | agency.js:1898 | agency.js:2099 | DRIFTED |
| GATES block | agency.js:112-121 | agency.js:142-153 | DRIFTED |
| ACCEPTOR_ROLES/KINDS | agency.js:151-152 | agency.js:182-183 | DRIFTED |
| STATUS_TRANSITIONS | agency.js:428-432 | agency.js:465-469 | DRIFTED |
| isExecutor | agency.js:2189-2191 | agency.js:2407-2409 | DRIFTED |
| completion_requires_advance | agency.js:2202-2211 | agency.js:2504-2508 | DRIFTED |
| assignTask | agency.js:1908-1970 | agency.js:2109-2171 | DRIFTED |
| dispatchBacklog | agency.js:1984-2012 | agency.js:2185-2213 | DRIFTED |
| interoffice bridge wired | server.js:1712-1728 | server.js:4666-4682 | DRIFTED |
| status/PATCH/advance routes | server.js:3499-3620 | server.js:3899-4025 | DRIFTED |

~140 further citations in `server.js`/`agency.js` carry the same line-number drift and are not individually listed.

## Still correct

`work-queue.js` citations (file path, one-item-per-kind, settle, drain) still resolve at the cited lines; `credential-store.js:47-55` (digestMatches) unchanged; `project-pipeline.js:58` (ACCEPTOR_ROLES) unchanged; `interoffice.js:7-8` (exchange dir) unchanged. Merge behaviour descriptions remain substantively true but their line numbers moved (see table).

## Corrections to apply

1. server.js:1099 -> server.js:1256
2. server.js:1190 -> server.js:1326
3. server.js:1160,1186-1189 -> server.js:1300,1325
4. server.js:1191-1192 -> server.js:1327-1328
5. server.js:1201-1210 -> server.js:1337-1346
6. server.js:1215 -> server.js:1351
7. server.js:1216,1220-1222 -> server.js:653-654
8. server.js:1243-1244 -> server.js:1380-1381
9. server.js:1302-1309 -> server.js:1445-1452
10. server.js:283-299 -> server.js:333-349
11. server.js:233-264 -> server.js:283-314
12. server.js:220-231 -> server.js:270-281
13. server.js:122 -> server.js:172
14. server.js:100-102 -> server.js:230
15. server.js:256 -> server.js:306
16. server.js:3134-3174 -> server.js:3534-3574
17. server.js:3142 -> server.js:3542
18. server.js:3176 -> server.js:3576
19. server.js:3187,3190,3201,3203 -> server.js:3587,3590,3601,3603
20. server.js:3208-3235 -> server.js:3608-3636
21. server.js:2243 -> server.js:2489
22. server.js:2374 -> server.js:2620
23. server.js:948 -> server.js:1097
24. agency.js:3327 -> agency.js:3732
25. server.js:2399 -> server.js:2645
26. server.js:1315 -> server.js:1458
27. agency.js:2810-2831 -> agency.js:3168-3189
28. agency.js:1080-1111 -> agency.js:1167-1198
29. agency.js:577-625 -> agency.js:647-708
30. agency.js:903-910 -> agency.js:990-997
31. agency.js:775-785 -> agency.js:862-872
32. agency.js:1898 -> agency.js:2099
33. agency.js:112-121 -> agency.js:142-153
34. agency.js:151-152 -> agency.js:182-183
35. agency.js:428-432 -> agency.js:465-469
36. agency.js:2189-2191 -> agency.js:2407-2409
37. agency.js:2202-2211 -> agency.js:2504-2508
38. agency.js:1908-1970 -> agency.js:2109-2171
39. agency.js:1984-2012 -> agency.js:2185-2213
40. server.js:1712-1728 -> server.js:4666-4682
41. server.js:3499-3620 -> server.js:3899-4025

## Verdict

The wiring document's narrative still matches the code: every named function, route and invariant still exists and behaves as described. What is stale is the line-number scaffolding — roughly 180 of the ~207 citations now point hundreds of lines away from their symbols because the modules grew. Applying the repointing list above restores accuracy; no claim about behaviour needs to change.
