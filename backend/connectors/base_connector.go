package connectors

import (
	"context"
	"datawiz/backend/pkg/contracts"
)

type Connector interface {
	RunQuery(ctx context.Context, config map[string]interface{}, req contracts.QueryRequest) (*contracts.DataFrame, error)
	GetTables(ctx context.Context, config map[string]interface{}) ([]string, error)
	GetSchema(ctx context.Context, config map[string]interface{}, table string) ([]contracts.Column, error)
	Ping(ctx context.Context, config map[string]interface{}) error
}

func getString(config map[string]interface{}, key string) string {
	value, ok := config[key]
	if !ok || value == nil {
		return ""
	}
	str, ok := value.(string)
	if !ok {
		return ""
	}
	return str
}

func getFloatAsInt(config map[string]interface{}, key string, fallback int) int {
	value, ok := config[key]
	if !ok || value == nil {
		return fallback
	}

	switch typed := value.(type) {
	case float64:
		return int(typed)
	case int:
		return typed
	default:
		return fallback
	}
}
