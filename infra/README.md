# Infrastructure

Start all local services:

```bash
docker compose -f docker-compose.yml up -d
```

Services:

- Metadata PostgreSQL: `localhost:5432` (`postgres/postgres`, db: `datawiz_meta`)
- Sample analytics PostgreSQL: `localhost:5433` (`postgres/postgres`, db: `sample_analytics`)
- Redis: `localhost:6379`
- OpenSearch: `http://localhost:9200`

OpenSearch in this compose is configured for local development with security plugin disabled.

Seed OpenSearch sample data:

```bash
curl -X PUT "http://localhost:9200/sample-logs"
curl -X POST "http://localhost:9200/sample-logs/_doc/1?refresh=true" -H "Content-Type: application/json" -d "{\"level\":\"info\",\"service\":\"api\",\"count\":14,\"region\":\"us\"}"
```
