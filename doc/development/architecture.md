# Architecture Notes (V1)

## Platform Shape

- Frontend: React + MUI + ECharts + react-grid-layout
- Backend: Go + Gin + GORM
- Metadata store: PostgreSQL (`datawiz_meta`)
- Cache: Redis
- Connectors: PostgreSQL, OpenSearch

## Verified Query Path

1. Frontend sends `POST /api/v1/query/execute`.
2. Backend resolves datasource and decrypts connector config.
3. Query engine normalizes `max_rows`/`timeout_sec` to configured bounds.
4. Validator enforces datasource-specific rules:
   - PostgreSQL: read-only `SELECT/WITH` only.
   - OpenSearch: JSON object DSL only.
5. Redis cache lookup using normalized key (`datasource + query + limits`).
6. On cache miss, connector executes query and returns universal dataframe.
7. Backend writes query history and cache metadata.
8. Frontend renders chart and displays cache-hit status.

## Dashboard Path

1. Query Lab saves chart config + query into backend (`/charts`).
2. Dashboard editor loads dashboard + charts (`/dashboards/:id`).
3. Each widget reruns its saved query and renders ECharts.
4. Layout updates are persisted via `/dashboards/:id` with layout JSON.

## Deferred to V2

- RabbitMQ/worker async execution
- ClickHouse connector
- Multi-user RBAC
