# Local Demo Runbook

## 1) Start infrastructure

```bash
docker compose -f infra/docker-compose.yml up -d
```

Expected ports:

- Metadata Postgres: `5432`
- Sample analytics Postgres: `5433`
- Redis: `6379`
- OpenSearch: `9200`

## 2) Start backend

```bash
cd backend
"C:\Program Files\Go\bin\go.exe" run ./cmd/server
```

Backend base URL: `http://localhost:8080/api/v1`

Seeded admin credentials (default):

- username: `admin`
- password: `admin123`

## 3) Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 4) Seed OpenSearch sample data (once)

```bash
curl -X PUT "http://localhost:9200/sample-logs"
curl -X POST "http://localhost:9200/sample-logs/_doc/1?refresh=true" -H "Content-Type: application/json" -d "{\"level\":\"info\",\"service\":\"api\",\"count\":14,\"region\":\"us\"}"
```

## 5) Acceptance flow

1. Log in with seeded admin.
2. Create and test PostgreSQL datasource (`postgres://postgres:postgres@localhost:5433/sample_analytics?sslmode=disable`).
3. Run SQL query in Query Lab and confirm chart renders.
4. Re-run same query and confirm cache-hit indicator.
5. Create dashboard, save chart, open dashboard editor.
6. Drag/resize widget, save layout, refresh page, confirm layout persists.
7. Create and test OpenSearch datasource (`endpoint=http://localhost:9200`, `index=sample-logs`).
8. Run JSON DSL query and confirm chart renders.
