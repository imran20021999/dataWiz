# Engineering Decisions (V1)

- Monorepo layout with separate `frontend` and `backend` apps.
- Single-admin auth for initial release.
- Sync query execution in V1; async queue deferred.
- Redis result caching enabled by default.
- Connector plugin pattern for datasource extensibility.
- Universal dataframe contract for chart rendering consistency.
