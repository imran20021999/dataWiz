package query_engine

import (
	"context"
	"datawiz/backend/models"
	"datawiz/backend/pkg/contracts"
)

func (e *Engine) ExecuteQuery(ctx context.Context, userID string, datasource models.DataSource, datasourceConfig map[string]interface{}, request contracts.QueryRequest) (*contracts.DataFrame, error) {
	return e.Execute(ctx, userID, datasource, datasourceConfig, request)
}
