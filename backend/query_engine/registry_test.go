package query_engine_test

import (
	"datawiz/backend/connectors"
	"testing"
)

func TestConnectorRegistryLookup(t *testing.T) {
	registry := connectors.NewRegistry()
	registry.Register("postgres", connectors.NewPostgresConnector())

	if _, err := registry.Get("postgres"); err != nil {
		t.Fatalf("expected connector to be registered: %v", err)
	}

	if _, err := registry.Get("unknown"); err == nil {
		t.Fatal("expected unknown connector lookup to fail")
	}
}
