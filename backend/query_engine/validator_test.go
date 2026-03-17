package query_engine

import (
	"datawiz/backend/pkg/contracts"
	"testing"
)

func TestValidateQuerySQL(t *testing.T) {
	request := contracts.QueryRequest{QueryType: "sql", QueryText: "SELECT * FROM users"}
	if err := ValidateQuery("postgres", request); err != nil {
		t.Fatalf("expected valid query, got error: %v", err)
	}
}

func TestValidateQueryRejectsMutatingSQL(t *testing.T) {
	request := contracts.QueryRequest{QueryType: "sql", QueryText: "DELETE FROM users"}
	if err := ValidateQuery("postgres", request); err == nil {
		t.Fatal("expected mutating query to fail")
	}
}

func TestValidateOpenSearchJSON(t *testing.T) {
	request := contracts.QueryRequest{QueryType: "os_dsl", QueryText: `{"query":{"match_all":{}}}`}
	if err := ValidateQuery("opensearch", request); err != nil {
		t.Fatalf("expected valid json DSL, got: %v", err)
	}
}
