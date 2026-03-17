# DataWiz V1 Monorepo

This repository implements the DataWiz MVP with a local demo-ready architecture.

## Workspace Layout

- `frontend/` React dashboard app (MUI + ECharts + react-grid-layout)
- `backend/` Go API (Gin + GORM + Redis + connector query engine)
- `doc/` development documentation and shared contracts
- `infra/` Docker compose for Postgres, Redis, OpenSearch

## Core Capabilities

- Seeded-admin authentication (`/auth/login`, `/auth/me`)
- Datasource management (PostgreSQL + OpenSearch)
- Synchronous query execution with Redis result caching
- Universal dataframe response model
- Dashboard + chart CRUD
- Draggable/resizable dashboard widgets

## Quick Start

1. Start infrastructure:

```bash
docker compose -f infra/docker-compose.yml up -d
```

2. Start backend:

```bash
cd backend
"C:\Program Files\Go\bin\go.exe" run ./cmd/server
```

3. Start frontend:

```bash
cd frontend
npm install
npm run dev
```

For full acceptance steps, see:

- `doc/development/runbook.md`

## Root Scripts

```bash
npm run dev:frontend
npm run build:frontend
npm run lint:frontend
npm run test:frontend
npm run dev:backend
npm run check:backend
```

## Deferred to V2

- RabbitMQ async query execution
- Multi-user RBAC
- ClickHouse connector
- Alerting/scheduling
