package query_engine

import (
	"datawiz/backend/pkg/contracts"
	"testing"
)

func TestBuildCacheKeyStable(t *testing.T) {
	req1 := contracts.QueryRequest{QueryType: "sql", QueryText: "SELECT   * FROM users", MaxRows: 100, TimeoutSec: 20}
	req2 := contracts.QueryRequest{QueryType: "sql", QueryText: "select * from users", MaxRows: 100, TimeoutSec: 20}

	key1 := BuildCacheKey("source-1", req1)
	key2 := BuildCacheKey("source-1", req2)

	if key1 != key2 {
		t.Fatalf("expected normalized keys to match, got %s != %s", key1, key2)
	}
}
