package query_engine

import (
	"crypto/sha256"
	"datawiz/backend/pkg/contracts"
	"encoding/hex"
	"encoding/json"
	"strconv"
	"strings"
)

func BuildCacheKey(datasourceID string, request contracts.QueryRequest) string {
	normalizedQuery := normalizeQueryText(request.QueryType, request.QueryText)
	payload := strings.Join([]string{
		datasourceID,
		strings.ToLower(strings.TrimSpace(request.QueryType)),
		normalizedQuery,
		intToString(request.MaxRows),
		intToString(request.TimeoutSec),
	}, "|")

	hash := sha256.Sum256([]byte(payload))
	return "query_result:" + hex.EncodeToString(hash[:])
}

func BuildQueryHash(request contracts.QueryRequest) string {
	normalizedQuery := normalizeQueryText(request.QueryType, request.QueryText)
	hash := sha256.Sum256([]byte(strings.Join([]string{request.QueryType, normalizedQuery}, "|")))
	return hex.EncodeToString(hash[:])
}

func normalizeQueryText(queryType, queryText string) string {
	trimmed := strings.TrimSpace(queryText)
	if strings.EqualFold(queryType, "sql") {
		return strings.Join(strings.Fields(strings.ToLower(trimmed)), " ")
	}

	var payload map[string]interface{}
	if err := json.Unmarshal([]byte(trimmed), &payload); err != nil {
		return trimmed
	}
	encoded, err := json.Marshal(payload)
	if err != nil {
		return trimmed
	}
	return string(encoded)
}

func intToString(value int) string {
	return strconv.Itoa(value)
}
