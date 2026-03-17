package query_engine

import "datawiz/backend/pkg/contracts"

func NewEmptyDataFrame() *contracts.DataFrame {
	return &contracts.DataFrame{
		Columns: []contracts.Column{},
		Rows:    [][]interface{}{},
		Meta:    contracts.DataFrameMeta{},
	}
}
