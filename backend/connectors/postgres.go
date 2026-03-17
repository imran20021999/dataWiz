package connectors

import (
	"context"
	"database/sql"
	"datawiz/backend/pkg/contracts"
	"fmt"
	"reflect"
	"strings"
	"time"

	_ "github.com/lib/pq"
)

type PostgresConnector struct{}

func NewPostgresConnector() *PostgresConnector {
	return &PostgresConnector{}
}

func (p *PostgresConnector) dbFromConfig(config map[string]interface{}) (*sql.DB, error) {
	dsn := getString(config, "dsn")
	if dsn == "" {
		return nil, fmt.Errorf("missing postgres config: dsn")
	}

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, err
	}
	db.SetConnMaxLifetime(2 * time.Minute)
	db.SetMaxOpenConns(5)
	db.SetMaxIdleConns(2)
	return db, nil
}

func (p *PostgresConnector) Ping(ctx context.Context, config map[string]interface{}) error {
	db, err := p.dbFromConfig(config)
	if err != nil {
		return err
	}
	defer db.Close()
	return db.PingContext(ctx)
}

func (p *PostgresConnector) GetTables(ctx context.Context, config map[string]interface{}) ([]string, error) {
	db, err := p.dbFromConfig(config)
	if err != nil {
		return nil, err
	}
	defer db.Close()

	rows, err := db.QueryContext(ctx, `
		SELECT table_name
		FROM information_schema.tables
		WHERE table_schema = 'public'
		ORDER BY table_name
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := []string{}
	for rows.Next() {
		var tableName string
		if err := rows.Scan(&tableName); err != nil {
			return nil, err
		}
		result = append(result, tableName)
	}
	return result, rows.Err()
}

func (p *PostgresConnector) GetSchema(ctx context.Context, config map[string]interface{}, table string) ([]contracts.Column, error) {
	db, err := p.dbFromConfig(config)
	if err != nil {
		return nil, err
	}
	defer db.Close()

	rows, err := db.QueryContext(ctx, `
		SELECT column_name, data_type
		FROM information_schema.columns
		WHERE table_schema = 'public' AND table_name = $1
		ORDER BY ordinal_position
	`, table)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := []contracts.Column{}
	for rows.Next() {
		var name string
		var dataType string
		if err := rows.Scan(&name, &dataType); err != nil {
			return nil, err
		}
		result = append(result, contracts.Column{Name: name, Type: normalizePostgresType(dataType)})
	}
	return result, rows.Err()
}

func (p *PostgresConnector) RunQuery(ctx context.Context, config map[string]interface{}, req contracts.QueryRequest) (*contracts.DataFrame, error) {
	db, err := p.dbFromConfig(config)
	if err != nil {
		return nil, err
	}
	defer db.Close()

	query := strings.TrimSpace(req.QueryText)
	query = strings.TrimSuffix(query, ";")
	wrapped := fmt.Sprintf("SELECT * FROM (%s) AS datawiz_query LIMIT %d", query, req.MaxRows)

	rows, err := db.QueryContext(ctx, wrapped)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	columnNames, err := rows.Columns()
	if err != nil {
		return nil, err
	}

	columnTypes, err := rows.ColumnTypes()
	if err != nil {
		return nil, err
	}

	columns := make([]contracts.Column, len(columnNames))
	for i, name := range columnNames {
		columns[i] = contracts.Column{Name: name, Type: normalizePostgresType(columnTypes[i].DatabaseTypeName())}
	}

	resultRows := make([][]interface{}, 0)
	for rows.Next() {
		values := make([]interface{}, len(columnNames))
		pointers := make([]interface{}, len(columnNames))
		for i := range values {
			pointers[i] = &values[i]
		}

		if err := rows.Scan(pointers...); err != nil {
			return nil, err
		}

		normalized := make([]interface{}, len(values))
		for i, val := range values {
			normalized[i] = normalizeSQLValue(val)
			if columns[i].Type == "string" && normalized[i] != nil {
				columns[i].Type = inferTypeFromValue(normalized[i])
			}
		}
		resultRows = append(resultRows, normalized)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return &contracts.DataFrame{Columns: columns, Rows: resultRows}, nil
}

func normalizeSQLValue(value interface{}) interface{} {
	if value == nil {
		return nil
	}
	switch typed := value.(type) {
	case []byte:
		return string(typed)
	case time.Time:
		return typed.Format(time.RFC3339)
	default:
		return typed
	}
}

func inferTypeFromValue(value interface{}) string {
	switch value.(type) {
	case bool:
		return "boolean"
	case int, int8, int16, int32, int64,
		uint, uint8, uint16, uint32, uint64,
		float32, float64:
		return "number"
	case string:
		return "string"
	default:
		kind := reflect.ValueOf(value).Kind()
		if kind == reflect.Map || kind == reflect.Slice || kind == reflect.Array {
			return "json"
		}
		return "string"
	}
}

func normalizePostgresType(dataType string) string {
	s := strings.ToLower(dataType)
	switch {
	case strings.Contains(s, "int"), strings.Contains(s, "numeric"), strings.Contains(s, "double"), strings.Contains(s, "real"), strings.Contains(s, "decimal"):
		return "number"
	case strings.Contains(s, "bool"):
		return "boolean"
	case strings.Contains(s, "time"), strings.Contains(s, "date"):
		return "datetime"
	case strings.Contains(s, "json"):
		return "json"
	default:
		return "string"
	}
}
