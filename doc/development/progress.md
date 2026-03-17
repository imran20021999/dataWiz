# Development Progress

## Verified in this MVP pass

- Installed Go toolchain and validated backend compile (`go build ./...`).
- Backend runtime boot verified against Docker infra.
- API integration checks verified:
  - Auth login (`/auth/login`)
  - Datasource create + test for PostgreSQL and OpenSearch
  - Query execution for SQL and OpenSearch DSL
  - Redis cache behavior (first miss, second hit)
  - Cache invalidation after datasource update
  - Dashboard + chart save and layout persistence
- Frontend checks verified:
  - `npm run build`
  - `npm run lint`
  - `npm run test:run`
- OpenSearch container startup issue fixed in compose (local-dev security settings).
- Documentation consolidated in `doc/` with runbook.

## Known environment limitation

- `go test ./...` is blocked by local Application Control policy when Go executes generated test binaries.
- Unit test files are present and compile, but test binary execution is policy-restricted in this environment.

## Next technical step (optional)

- Add frontend code splitting for chart-heavy bundles to reduce build chunk size warnings.
