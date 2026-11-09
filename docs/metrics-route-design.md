# Metrics Route Design

## Overview
The metrics route provides aggregated performance and usage data for a given project. It is a read‑only protected endpoint that returns JSON structured data under the key `metrics`.

## Endpoint
```
GET /api/v1/metrics?projectId={UUID}
```

| Query Param | Type   | Required | Description                     |
|-------------|--------|----------|----------------------------------|
| `projectId` | String | Yes      | UUID of the project to query.

## Authentication
Admins and the project owner can access this endpoint.
Implement using the existing `auth.requireAuth` middleware and an additional check `auth.requireProjectAdmin(projectId)`.

## Response Format
```json
{
  "status": "ok",
  "metrics": {
    "activeUsers": 123,
    "requestRate": {
      "lastHour": 456,
      "lastDay": 7890
    },
    "errors": 2,
    "uptime": "99.9%"
  }
}
```

## Error Handling
- `400` – Missing/invalid `projectId`. 
- `401` – Unauthenticated.
- `403` – Forbidden (user not admin).
- `404` – Project not found.
- `500` – Unexpected server errors.

## Performance and Caching
- The route should be *idempotent*; metrics are pre‑computed and cached in Redis with a 5‑minute TTL.
- Use `etag` header based on a hash of the metrics payload.

## Security
- No parameters are accepted in the body; all data comes from the query string.
- Sanitise `projectId` before using it in DB queries to prevent injection.

## Work Items
1. Add route handler in `server.js`.
2. Implement `auth.requireProjectAdmin` middleware.
3. Add Redis caching logic.
4. Write integration tests (see `tests/metrics-route.test.ts`).

## Dependencies
- `express`, `redis`, `uuid` (already in `package.json`).
- `jest` and `supertest` for tests.

## Notes
- The design assumes a MongoDB or PostgreSQL backend mapping project IDs to metric snapshots.
- The test suite will verify authentication flow, error cases, and correct JSON shape.
