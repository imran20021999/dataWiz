package connectors

import (
	"bytes"
	"context"
	"datawiz/backend/pkg/contracts"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"sort"
	"strings"
	"time"
)

type OpenSearchConnector struct {
	httpClient *http.Client
}

func NewOpenSearchConnector() *OpenSearchConnector {
	return &OpenSearchConnector{httpClient: &http.Client{Timeout: 45 * time.Second}}
}

func (o *OpenSearchConnector) Ping(ctx context.Context, config map[string]interface{}) error {
	endpoint := strings.TrimSuffix(getString(config, "endpoint"), "/")
	if endpoint == "" {
		return fmt.Errorf("missing opensearch config: endpoint")
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return err
	}
	o.applyAuth(req, config)
	resp, err := o.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode >= 300 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("opensearch ping failed: %s", string(body))
	}
	return nil
}

func (o *OpenSearchConnector) GetTables(ctx context.Context, config map[string]interface{}) ([]string, error) {
	endpoint := strings.TrimSuffix(getString(config, "endpoint"), "/")
	if endpoint == "" {
		return nil, fmt.Errorf("missing opensearch config: endpoint")
	}

	url := endpoint + "/_cat/indices?format=json"
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	o.applyAuth(req, config)

	resp, err := o.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode >= 300 {
		return nil, fmt.Errorf("opensearch indices request failed: %s", string(body))
	}

	var data []map[string]interface{}
	if err := json.Unmarshal(body, &data); err != nil {
		return nil, err
	}

	indices := make([]string, 0, len(data))
	for _, row := range data {
		if idx, ok := row["index"].(string); ok {
			indices = append(indices, idx)
		}
	}
	sort.Strings(indices)
	return indices, nil
}

func (o *OpenSearchConnector) GetSchema(ctx context.Context, config map[string]interface{}, table string) ([]contracts.Column, error) {
	endpoint := strings.TrimSuffix(getString(config, "endpoint"), "/")
	if endpoint == "" {
		return nil, fmt.Errorf("missing opensearch config: endpoint")
	}
	if table == "" {
		table = getString(config, "index")
	}
	if table == "" {
		return nil, fmt.Errorf("missing opensearch index")
	}

	url := fmt.Sprintf("%s/%s/_mapping", endpoint, table)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	o.applyAuth(req, config)

	resp, err := o.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode >= 300 {
		return nil, fmt.Errorf("opensearch mapping request failed: %s", string(body))
	}

	var mapping map[string]interface{}
	if err := json.Unmarshal(body, &mapping); err != nil {
		return nil, err
	}

	columns := []contracts.Column{}
	for _, indexBody := range mapping {
		indexMap, ok := indexBody.(map[string]interface{})
		if !ok {
			continue
		}
		mappings, _ := indexMap["mappings"].(map[string]interface{})
		properties, _ := mappings["properties"].(map[string]interface{})
		for field, rawDef := range properties {
			def, _ := rawDef.(map[string]interface{})
			fieldType, _ := def["type"].(string)
			columns = append(columns, contracts.Column{Name: field, Type: normalizeOpenSearchType(fieldType)})
		}
	}
	sort.Slice(columns, func(i, j int) bool { return columns[i].Name < columns[j].Name })
	return columns, nil
}

func (o *OpenSearchConnector) RunQuery(ctx context.Context, config map[string]interface{}, req contracts.QueryRequest) (*contracts.DataFrame, error) {
	endpoint := strings.TrimSuffix(getString(config, "endpoint"), "/")
	if endpoint == "" {
		return nil, fmt.Errorf("missing opensearch config: endpoint")
	}
	index := getString(config, "index")
	if index == "" {
		return nil, fmt.Errorf("missing opensearch config: index")
	}

	var queryBody map[string]interface{}
	if err := json.Unmarshal([]byte(req.QueryText), &queryBody); err != nil {
		return nil, fmt.Errorf("invalid query json: %w", err)
	}
	if _, ok := queryBody["size"]; !ok {
		queryBody["size"] = req.MaxRows
	}

	payload, err := json.Marshal(queryBody)
	if err != nil {
		return nil, err
	}

	url := fmt.Sprintf("%s/%s/_search", endpoint, index)
	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(payload))
	if err != nil {
		return nil, err
	}
	httpReq.Header.Set("Content-Type", "application/json")
	o.applyAuth(httpReq, config)

	resp, err := o.httpClient.Do(httpReq)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}
	if resp.StatusCode >= 300 {
		return nil, fmt.Errorf("opensearch search failed: %s", string(body))
	}

	var parsed map[string]interface{}
	if err := json.Unmarshal(body, &parsed); err != nil {
		return nil, err
	}

	hitsRaw, _ := parsed["hits"].(map[string]interface{})
	hitsArray, _ := hitsRaw["hits"].([]interface{})
	if len(hitsArray) == 0 {
		return &contracts.DataFrame{Columns: []contracts.Column{}, Rows: [][]interface{}{}}, nil
	}

	columnsMap := map[string]string{}
	rows := make([][]interface{}, 0, len(hitsArray))
	orderedColumns := []string{}

	for _, item := range hitsArray {
		hit, _ := item.(map[string]interface{})
		source, _ := hit["_source"].(map[string]interface{})
		for key, value := range source {
			if _, exists := columnsMap[key]; !exists {
				columnsMap[key] = inferOpenSearchType(value)
				orderedColumns = append(orderedColumns, key)
			}
		}
	}

	sort.Strings(orderedColumns)
	columns := make([]contracts.Column, len(orderedColumns))
	for i, key := range orderedColumns {
		columns[i] = contracts.Column{Name: key, Type: columnsMap[key]}
	}

	for _, item := range hitsArray {
		hit, _ := item.(map[string]interface{})
		source, _ := hit["_source"].(map[string]interface{})
		row := make([]interface{}, len(orderedColumns))
		for i, key := range orderedColumns {
			row[i] = source[key]
		}
		rows = append(rows, row)
	}

	return &contracts.DataFrame{Columns: columns, Rows: rows}, nil
}

func (o *OpenSearchConnector) applyAuth(req *http.Request, config map[string]interface{}) {
	username := getString(config, "username")
	password := getString(config, "password")
	if username != "" {
		req.SetBasicAuth(username, password)
	}
}

func inferOpenSearchType(value interface{}) string {
	switch value.(type) {
	case bool:
		return "boolean"
	case float64, float32, int, int32, int64, int16, int8, uint, uint64:
		return "number"
	case map[string]interface{}, []interface{}:
		return "json"
	default:
		return "string"
	}
}

func normalizeOpenSearchType(source string) string {
	s := strings.ToLower(source)
	switch {
	case strings.Contains(s, "date"):
		return "datetime"
	case strings.Contains(s, "bool"):
		return "boolean"
	case strings.Contains(s, "long"), strings.Contains(s, "int"), strings.Contains(s, "double"), strings.Contains(s, "float"), strings.Contains(s, "scaled_float"):
		return "number"
	case strings.Contains(s, "object"), strings.Contains(s, "nested"):
		return "json"
	default:
		return "string"
	}
}
