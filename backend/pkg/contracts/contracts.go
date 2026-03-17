package contracts

type Column struct {
	Name string `json:"name"`
	Type string `json:"type"`
}

type DataFrameMeta struct {
	RowCount  int64 `json:"row_count"`
	ElapsedMS int64 `json:"elapsed_ms"`
	Cached    bool  `json:"cached"`
}

type DataFrame struct {
	Columns []Column        `json:"columns"`
	Rows    [][]interface{} `json:"rows"`
	Meta    DataFrameMeta   `json:"meta"`
}

type QueryRequest struct {
	DatasourceID string `json:"datasource_id"`
	QueryType    string `json:"query_type"`
	QueryText    string `json:"query_text"`
	MaxRows      int    `json:"max_rows"`
	TimeoutSec   int    `json:"timeout_sec"`
}
