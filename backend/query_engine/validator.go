package query_engine

import (
	"datawiz/backend/pkg/contracts"
	"encoding/json"
	"fmt"
	"regexp"
	"strings"
)

var forbiddenSQLPattern = regexp.MustCompile(`(?i)\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|merge|call|exec|execute|copy|vacuum|analyze|refresh)\b`)

func ValidateQuery(datasourceType string, req contracts.QueryRequest) error {
	queryType := strings.TrimSpace(strings.ToLower(req.QueryType))
	if queryType == "" {
		return fmt.Errorf("query_type is required")
	}

	switch datasourceType {
	case "postgres":
		if queryType != "sql" {
			return fmt.Errorf("postgres datasource requires query_type=sql")
		}
		return validateReadOnlySQL(req.QueryText)
	case "opensearch":
		if queryType != "os_dsl" {
			return fmt.Errorf("opensearch datasource requires query_type=os_dsl")
		}
		return validateOpenSearchDSL(req.QueryText)
	default:
		return fmt.Errorf("unsupported datasource type: %s", datasourceType)
	}
}

func validateReadOnlySQL(query string) error {
	normalized := strings.TrimSpace(query)
	if normalized == "" {
		return fmt.Errorf("query_text is required")
	}

	if forbiddenSQLPattern.MatchString(normalized) {
		return fmt.Errorf("query contains non-read-only SQL keywords")
	}

	upper := strings.ToUpper(normalized)
	if !(strings.HasPrefix(upper, "SELECT") || strings.HasPrefix(upper, "WITH")) {
		return fmt.Errorf("only SELECT or WITH queries are allowed")
	}

	if strings.Contains(normalized, ";") {
		return fmt.Errorf("multi-statement queries are not allowed")
	}

	return nil
}

func validateOpenSearchDSL(query string) error {
	normalized := strings.TrimSpace(query)
	if normalized == "" {
		return fmt.Errorf("query_text is required")
	}

	var payload interface{}
	if err := json.Unmarshal([]byte(normalized), &payload); err != nil {
		return fmt.Errorf("query_text must be valid JSON object")
	}

	_, ok := payload.(map[string]interface{})
	if !ok {
		return fmt.Errorf("query_text must be a JSON object")
	}

	return nil
}
