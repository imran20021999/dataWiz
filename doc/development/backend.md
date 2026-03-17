# DataWiz Backend (Go + Gin)

## Run locally

1. Start infra services:

```bash
docker compose -f ../infra/docker-compose.yml up -d
```

2. (Optional) copy `.env.example` to `.env` and override values.

3. Run backend:

```bash
"C:\Program Files\Go\bin\go.exe" run ./cmd/server
```

## Backend checks

Compile check:

```bash
"C:\Program Files\Go\bin\go.exe" build ./...
```

Note: in this environment, `go test` binary execution is blocked by local application control policy.

## API base

`http://localhost:8080/api/v1`

## Seeded admin

The server seeds the admin user from `ADMIN_USERNAME` and `ADMIN_PASSWORD` on startup.
